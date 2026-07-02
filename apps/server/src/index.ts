import { cors } from "@elysiajs/cors";
import { auth } from "@vertice-rastreamento/auth";
import { env } from "@vertice-rastreamento/env/server";
import { Elysia } from "elysia";
import { usersRoutes } from "./presentation/routes/users";
import { companiesRoutes } from "./presentation/routes/companies";
import { trackingRoutes } from "./presentation/routes/tracking";
import swagger from "@elysiajs/swagger";

new Elysia()
    .use(
        cors({
            origin: env.CORS_ORIGIN,
            methods: ["GET", "POST", "PATCH", "DELETE", "OPTIONS"],
            allowedHeaders: ["Content-Type", "Authorization"],
            credentials: true,
        }),
    )
    .use(
        swagger({
            documentation: {
                info: {
                    title: "Vertice Rastreamento API",
                    version: "1.0.0",
                    description: "API de rastreamento GPS em tempo real",
                },
                tags: [
                    { name: "Users", description: "Gestão de usuários" },
                    { name: "Companies", description: "Gestão de empresas" },
                    { name: "Tracking", description: "Rastreamento GPS" },
                ],
            },
        }),
    )
    .all("/api/auth/*", async (context) => {
        const { request, status } = context;
        if (["POST", "GET"].includes(request.method)) {
            return auth.handler(request);
        }
        return status(405);
    })
    .use(
        new Elysia({ prefix: "/api" })
            .use(usersRoutes)
            .use(companiesRoutes)
            .use(trackingRoutes),
    )
    .get("/", () => "Hello World!")
    .listen(3000, () => {
        console.log("Server is running on http://localhost:3000");
        console.log("Swagger: http://localhost:3000/swagger");
    });
