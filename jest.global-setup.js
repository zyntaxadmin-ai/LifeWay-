// Tests run in a zone with daylight saving time unless TZ is already set.
module.exports = async () => {
  process.env.TZ = process.env.TZ || 'America/New_York';
};
