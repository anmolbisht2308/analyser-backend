import dotenv from 'dotenv';
import path from 'path';
import { z } from 'zod';

dotenv.config({ path: path.join(__dirname, '../../.env') });

const envVarsSchema = z.object({
    NODE_ENV: z.enum(['production', 'development', 'test']).default('development'),
    PORT: z.string().default('3000').transform((str) => parseInt(str, 10)),
    MONGODB_URL: z.string().url().default('mongodb://localhost:27017/analyser-db'),
    JWT_SECRET: z.string().min(1).default('thisisasupersecret'),
    JWT_ACCESS_EXPIRATION_MINUTES: z.string().default('30').transform((str) => parseInt(str, 10)),
    JWT_REFRESH_EXPIRATION_DAYS: z.string().default('30').transform((str) => parseInt(str, 10)),
    SMTP_HOST: z.string().optional(),
    SMTP_PORT: z.string().default('587').transform((str) => parseInt(str, 10)).optional(),
    SMTP_USERNAME: z.string().optional(),
    SMTP_PASSWORD: z.string().optional(),
    EMAIL_FROM: z.string().email().optional(),
    OPENROUTER_API_KEY: z.string().optional(),
    OLLAMA_HOST: z.string().default('http://127.0.0.1:11434'),
    OLLAMA_MODEL: z.string().default('llama3.1:8b'),
});

const envVars = envVarsSchema.parse(process.env);

export default {
    env: envVars.NODE_ENV,
    port: envVars.PORT,
    mongoose: {
        url: envVars.MONGODB_URL + (envVars.NODE_ENV === 'test' ? '-test' : ''),
    },
    jwt: {
        secret: envVars.JWT_SECRET,
        accessExpirationMinutes: envVars.JWT_ACCESS_EXPIRATION_MINUTES,
        refreshExpirationDays: envVars.JWT_REFRESH_EXPIRATION_DAYS,
    },
    email: {
        smtp: {
            host: envVars.SMTP_HOST,
            port: envVars.SMTP_PORT,
            auth: {
                user: envVars.SMTP_USERNAME,
                pass: envVars.SMTP_PASSWORD,
            },
        },
        from: envVars.EMAIL_FROM,
    },
    ollama: {
        host: envVars.OLLAMA_HOST,
        model: envVars.OLLAMA_MODEL,
    },
    openRouter: {
        apiKey: envVars.OPENROUTER_API_KEY,
    },
};
