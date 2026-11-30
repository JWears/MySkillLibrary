export interface ApiEnvironment {
  DATABASE_URL: string;
  JWT_SECRET: string;
  HOST: string;
  PORT: number;
  NODE_ENV: string;
  CORS_ORIGINS?: string;
  ENABLE_SWAGGER?: string;
}

export function validateEnvironment(raw: Record<string, unknown>): ApiEnvironment {
  const databaseUrl = String(raw.DATABASE_URL ?? '');
  const jwtSecret = String(raw.JWT_SECRET ?? '');
  const port = Number(raw.PORT ?? 3000);

  if (!databaseUrl) {
    throw new Error('DATABASE_URL must be configured');
  }
  if (jwtSecret.length < 32) {
    throw new Error('JWT_SECRET must be at least 32 characters long');
  }
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error('PORT must be a valid TCP port');
  }

  return {
    ...raw,
    DATABASE_URL: databaseUrl,
    JWT_SECRET: jwtSecret,
    HOST: String(raw.HOST ?? '0.0.0.0'),
    PORT: port,
    NODE_ENV: String(raw.NODE_ENV ?? 'development'),
    ...(raw.CORS_ORIGINS ? { CORS_ORIGINS: String(raw.CORS_ORIGINS) } : {}),
    ...(raw.ENABLE_SWAGGER ? { ENABLE_SWAGGER: String(raw.ENABLE_SWAGGER) } : {})
  };
}
