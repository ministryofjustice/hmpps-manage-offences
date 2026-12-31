export default {
  transform: {
    '^.+\\.tsx?$': ['ts-jest'],
  },
  collectCoverageFrom: ['server/**/*.{ts,js,jsx,mjs}'],
  testMatch: ['<rootDir>/(server|job)/**/?(*.)(cy|test).{ts,js,jsx,mjs}'],
  testEnvironment: 'node',
  moduleNameMapper: {
    '^connect-redis$': '<rootDir>/node_modules/connect-redis/dist/connect-redis.js',
  },
  transformIgnorePatterns: ['/node_modules/(?!connect-redis/)'],
  reporters: [
    'default',
    [
      'jest-junit',
      {
        outputDirectory: 'test_results/jest/',
      },
    ],
    [
      './node_modules/jest-html-reporter',
      {
        outputPath: 'test_results/unit-test-reports.html',
      },
    ],
  ],
  moduleFileExtensions: ['web.js', 'js', 'json', 'node', 'ts'],
}
