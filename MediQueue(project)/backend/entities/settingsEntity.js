
const { EntitySchema } = require("typeorm");

class Settings {}

const SettingsSchema = new EntitySchema({
  name: "Settings",
  tableName: "settings",
  target: Settings,
  columns: {
    key: { primary: true, type: "varchar", length: 100 },
    value: { type: "jsonb" },
  },
});

module.exports = { Settings, SettingsSchema };
