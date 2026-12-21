
const { HttpError } = require("../utils/httpError");
const appointmentRepository = require("../repositories/appointmentRepository");
const followUpRepository = require("../repositories/followUpRepository");
const patientRepository = require("../repositories/patientRepository");
const slotService = require("./slotService");
const auditService = require("./auditService");
const notificationService = require("./notificationService");

const createFromAppointment = async ({ actor, appointmentId, payload }) => {
  const appointment = await appointmentRepository.findById(appointmentId);
  if (!appointment) throw new HttpError(404, "Appointment not found.");
  const doctorAllowed = actor.role === "doctor" &&
    Number(appointment.doctor?.user?.id) === Number(actor.id);
  if (!doctorAllowed && actor.role !== "admin") throw new HttpError(403, "Access denied.");

  const existing = await followUpRepository.findByOriginAppointment(appointment.id);
  if (existing && existing.status === "scheduled") {
    throw new HttpError(409, "A follow-up is already scheduled for this visit.");
  }

  if (payload.decline) {
    const row = await followUpRepository.saveNew({
      originAppointment: appointment,
      doctor: appointment.doctor,
      patient: appointment.patient,
      status: "declined",
      reason: payload.reason || null,
    });
    await auditService.appendAudit({
      actorId: actor.id, actorRole: actor.role,
      entity: "FollowUp", entityId: row.id, action: "decline",
      next: { originAppointmentId: appointment.id },
    });
    return { status: "declined", followUp: row };
  }

  const { appointmentDate, appointmentTime, reason } = payload;
  if (!appointmentDate || !appointmentTime) {
    throw new HttpError(400, "Provide appointmentDate and appointmentTime, or decline: true.");
  }
  await slotService.assertBookable({
    doctorId: appointment.doctor.id,
    date: appointmentDate,
    time: appointmentTime,
    patientId: appointment.patient?.id,
  });

  const saved = await appointmentRepository.saveNew({
    patient: appointment.patient,
    doctor: appointment.doctor,
    appointmentDate,
    appointmentTime,
    reason: reason || "Follow-up visit",
    status: "scheduled",
    source: "online",
    followUpOfId: appointment.id,
  });
  const row = await followUpRepository.saveNew({
    originAppointment: appointment,
    followUpAppointment: saved,
    doctor: appointment.doctor,
    patient: appointment.patient,
    status: "scheduled",
    reason: reason || null,
  });
  await auditService.appendAudit({
    actorId: actor.id, actorRole: actor.role,
    entity: "FollowUp", entityId: row.id, action: "create",
    next: { appointmentId: saved.id },
  });
  await notificationService.notify({
    userId: saved.patient?.user?.id,
    type: "follow_up_scheduled",
    payload: {
      appointmentId: saved.id,
      doctorName: saved.doctor?.user?.name || "your doctor",
      date: saved.appointmentDate,
      time: String(saved.appointmentTime || "").slice(0, 5),
    },
  });
  return { status: "scheduled", appointment: saved, followUp: row };
};

const listMine = async ({ actor }) => {
  const patient = await patientRepository.findByUserId(actor.id);
  if (!patient) throw new HttpError(404, "Patient profile not found.");
  return followUpRepository.listForPatient(patient.id);
};

const listForDoctor = async ({ actor }) => {
  const doctor = await require("../repositories/doctorRepository").findByUserId(actor.id);
  if (!doctor) throw new HttpError(404, "Doctor profile not found.");
  return followUpRepository.listForDoctor(doctor.id);
};

module.exports = { createFromAppointment, listMine, listForDoctor };
