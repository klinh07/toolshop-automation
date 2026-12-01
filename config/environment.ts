import dotenv from 'dotenv';

dotenv.config();

function getRequiredEnv(key: string): string {
  const value = process.env[key];

  if (!value || !value.trim()) {
    throw new Error(`Missing required environment variable: ${key}`);
  }

  return value;
}

export const environment = {
  name: process.env.TEST_ENV || 'local',
  baseURL: getRequiredEnv('BASE_URL'),
};
