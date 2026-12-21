
const { body } = require("express-validator");

const optionalTime = (field) =>
  body(field).optional({ checkFalsy: true }).matches(/^\d{2}:\d{2}$/)
    .withMessage(`${field} must be HH:MM.`);

const requiredTime = (field) =>
  body(field).notEmpty().withMessage(`${field} is required.`)
    .matches(/^\d{2}:\d{2}$/).withMessage(`${field} must be HH:MM.`);

const optionalDate = (field) =>
  body(field).optional({ checkFalsy: true }).isDate().withMessage(`${field} must be YYYY-MM-DD.`);

const requiredDate = (field) =>
  body(field).notEmpty().withMessage(`${field} is required.`)
    .isDate().withMessage(`${field} must be YYYY-MM-DD.`);

module.exports = { optionalTime, requiredTime, optionalDate, requiredDate };
