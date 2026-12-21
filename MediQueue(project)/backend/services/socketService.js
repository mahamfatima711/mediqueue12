
let io = null;

const setIo = (instance) => { io = instance; };

const emit = (event, payload) => {
  if (io) io.emit(event, payload);
};

const emitToRoom = (room, event, payload) => {
  if (io) io.to(room).emit(event, payload);
};

const emitQueueUpdate = ({ doctorId, departmentId = null, summary = null }) => {
  emit("queue:update", { doctorId, departmentId, summary, at: new Date().toISOString() });
};

const emitTokenCalled = ({ doctorId, tokenNumber, patientUserId = null }) => {
  emit("token:called", { doctorId, tokenNumber });
  if (patientUserId) emitToRoom(`user:${patientUserId}`, "queue:called", { tokenNumber, doctorId });
};

module.exports = { setIo, emit, emitToRoom, emitQueueUpdate, emitTokenCalled };
