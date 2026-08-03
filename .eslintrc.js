module.exports = {
  extends: '@mate-academy/eslint-config',
  overrides: [
    {
      files: ['src/**/*.js'],
      env: {
        browser: true,
      },
      parserOptions: {
        sourceType: 'module',
      },
    },
  ],
};
