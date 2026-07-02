import { expo } from "@better-auth/expo";
import { createDb } from "@vertice-rastreamento/db";
import { bearer } from "better-auth/plugins";
import * as schema from "@vertice-rastreamento/db/schema/auth";
import { env } from "@vertice-rastreamento/env/server";
import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";

export function createAuth() {
    const db = createDb();

    return betterAuth({
        database: drizzleAdapter(db, {
            provider: "pg",
            schema: schema,
        }),
        trustedOrigins: [
            env.CORS_ORIGIN,
            "vertice-rastreamento://",
            "exp://",
            "http://localhost:8081",
        ],
        emailAndPassword: {
            enabled: true,
        },
        secret: env.BETTER_AUTH_SECRET,
        baseURL: env.BETTER_AUTH_URL,
        advanced: {
            defaultCookieAttributes: {
                sameSite: "none",
                secure: true,
                httpOnly: true,
            },
        },
        plugins: [expo(), bearer()],
        user: {
            additionalFields: {
                cpf: {
                    type: "string",
                    required: false,
                    nullable: true,
                },
                phone: {
                    type: "string",
                    required: false,
                    nullable: true,
                },
                systemRole: {
                    type: "string",
                    required: true,
                    defaultValue: "MEMBER",
                },
            },
        },
    });
}

export const auth = createAuth();
