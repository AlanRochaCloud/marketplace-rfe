process.env.JWT_SECRET = process.env.JWT_SECRET || 'jest_secret_minimum_16_chars';
process.env.DATABASE_URL =
  process.env.DATABASE_URL || 'postgresql://jest:jest@localhost:5432/jest?schema=public';
process.env.NODE_ENV = 'test';
