/** @type {import('@lingui/conf').LinguiConfig} */
module.exports = {
  sourceLocale: "en",
  locales: ["en"],
  catalogs: [
    {
      path: "<rootDir>/src/resume/locales/{locale}/messages",
      include: ["<rootDir>/src/resume"],
    },
  ],
};

