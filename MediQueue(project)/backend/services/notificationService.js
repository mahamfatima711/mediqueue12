
const notificationRepository = require("../repositories/notificationRepository");

const notify = async ({ userId, type, payload }) => {
  if (!userId) return null;
  return notificationRepository.saveNew({ user: { id: Number(userId) }, type, payload: payload || {} });
};

module.exports = { notify };
