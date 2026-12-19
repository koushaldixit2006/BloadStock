const productionEnvKeys = [
  'MONGODB_URI',
  'JWT_ACCESS_SECRET',
  'JWT_REFRESH_SECRET',
  'INTERNAL_SECRET',
  'OPTIMIZER_URL',
  'CORS_ORIGIN',
] as const;

const originalEnv = new Map<string, string | undefined>();

describe('Production environment validation', () => {
  beforeEach(() => {
    originalEnv.clear();
    for (const key of ['NODE_ENV', ...productionEnvKeys]) {
      originalEnv.set(key, process.env[key]);
      delete process.env[key];
    }
    process.env.NODE_ENV = 'production';
    jest.resetModules();
  });

  afterEach(() => {
    for (const [key, value] of originalEnv) {
      if (value === undefined) {
        delete process.env[key];
      } else {
        process.env[key] = value;
      }
    }
    jest.resetModules();
  });

  it('rejects startup when required deployment settings are missing', () => {
    const consoleError = jest.spyOn(console, 'error').mockImplementation(() => undefined);
    try {
      expect(() => require('../src/config')).toThrow('Invalid environment configuration');
    } finally {
      consoleError.mockRestore();
    }
  });

  it('accepts configured production settings', () => {
    process.env.MONGODB_URI = 'mongodb+srv://example.invalid/bloodstock';
    process.env.JWT_ACCESS_SECRET = 'a'.repeat(32);
    process.env.JWT_REFRESH_SECRET = 'b'.repeat(32);
    process.env.INTERNAL_SECRET = 'c'.repeat(16);
    process.env.OPTIMIZER_URL = 'http://bloodstock-optimizer:8000';
    process.env.CORS_ORIGIN = 'https://bloodstock.netlify.app';

    expect(() => require('../src/config')).not.toThrow();
  });
});
