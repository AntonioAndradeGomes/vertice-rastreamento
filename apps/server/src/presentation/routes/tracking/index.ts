import Elysia, { t } from "elysia";
import {
    startTrackingUseCase,
    endTrackingUseCase,
    saveLocationUseCase,
    listSessionsByUserUseCase,
    findActiveUsersByCompanyUseCase,
    requireRoleUseCase,
    getSessionUseCase,
} from "../../../infrastructure/database";
import {
    DomainError,
    NotFoundError,
    ForbiddenError,
    UnauthorizedError,
} from "@vertice-rastreamento/domain/errors";

export const trackingRoutes = new Elysia({ prefix: "/tracking" })
    .post(
        "/start",
        async ({ request, body, status }) => {
            try {
                const session = await getSessionUseCase.execute(request);
                return startTrackingUseCase.execute({
                    userId: session.user.id,
                    companyId: body.companyId,
                    source: body.source,
                });
            } catch (err) {
                if (err instanceof UnauthorizedError)
                    return status(401, { message: err.message });
                if (err instanceof NotFoundError)
                    return status(404, { message: err.message });
                if (err instanceof DomainError)
                    return status(400, { message: err.message });
                return status(500, { message: "Erro interno" });
            }
        },
        {
            body: t.Object({
                companyId: t.String({
                    description: "ID da empresa",
                    example: "550e8400-e29b-41d4-a716-446655440000",
                }),
                source: t.Union([t.Literal("MOBILE"), t.Literal("WEB")], {
                    description: "Origem do rastreamento",
                }),
            }),
            detail: {
                tags: ["Tracking"],
                summary: "Iniciar rastreamento",
                description:
                    "Ativa o envio de localização do usuário autenticado para uma empresa. Se já houver uma sessão ativa, ela é encerrada automaticamente.",
            },
        },
    )
    .post(
        "/stop",
        async ({ request, status }) => {
            try {
                const session = await getSessionUseCase.execute(request);
                return endTrackingUseCase.execute(session.user.id);
            } catch (err) {
                if (err instanceof UnauthorizedError)
                    return status(401, { message: err.message });
                if (err instanceof NotFoundError)
                    return status(404, { message: err.message });
                if (err instanceof DomainError)
                    return status(400, { message: err.message });
                return status(500, { message: "Erro interno" });
            }
        },
        {
            detail: {
                tags: ["Tracking"],
                summary: "Parar rastreamento",
                description:
                    "Encerra a sessão de rastreamento ativa do usuário autenticado.",
            },
        },
    )
    .post(
        "/location",
        async ({ request, body, status }) => {
            try {
                const session = await getSessionUseCase.execute(request);
                return saveLocationUseCase.execute({
                    userId: session.user.id,
                    companyId: body.companyId,
                    latitude: body.latitude,
                    longitude: body.longitude,
                    accuracy: body.accuracy ?? null,
                    source: body.source,
                });
            } catch (err) {
                if (err instanceof UnauthorizedError)
                    return status(401, { message: err.message });
                if (err instanceof NotFoundError)
                    return status(404, { message: err.message });
                if (err instanceof DomainError)
                    return status(400, { message: err.message });
                return status(500, { message: "Erro interno" });
            }
        },
        {
            body: t.Object({
                companyId: t.String({
                    description: "ID da empresa",
                    example: "550e8400-e29b-41d4-a716-446655440000",
                }),
                latitude: t.String({
                    description: "Latitude GPS",
                    example: "-9.6498700",
                }),
                longitude: t.String({
                    description: "Longitude GPS",
                    example: "-35.7089300",
                }),
                accuracy: t.Optional(
                    t.String({
                        description: "Precisão em metros",
                        example: "10.5",
                    }),
                ),
                source: t.Union([t.Literal("MOBILE"), t.Literal("WEB")], {
                    description: "Origem da localização",
                }),
            }),
            detail: {
                tags: ["Tracking"],
                summary: "Enviar localização",
                description:
                    "Recebe e persiste as coordenadas GPS do usuário autenticado. Requer sessão de rastreamento ativa.",
            },
        },
    )
    .get(
        "/sessions",
        async ({ request, status }) => {
            try {
                const session = await getSessionUseCase.execute(request);
                return listSessionsByUserUseCase.execute(session.user.id);
            } catch (err) {
                if (err instanceof UnauthorizedError)
                    return status(401, { message: err.message });
                if (err instanceof DomainError)
                    return status(400, { message: err.message });
                return status(500, { message: "Erro interno" });
            }
        },
        {
            detail: {
                tags: ["Tracking"],
                summary: "Histórico de sessões",
                description:
                    "Retorna o histórico de sessões de rastreamento do usuário autenticado, ordenado da mais recente para a mais antiga.",
            },
        },
    )
    .get(
        "/companies/:companyId/active-users",
        async ({ request, params, status }) => {
            try {
                await requireRoleUseCase.execute(request, ["SYSTEM_ADMIN"]);
                return findActiveUsersByCompanyUseCase.execute(
                    params.companyId,
                );
            } catch (err) {
                if (err instanceof UnauthorizedError)
                    return status(401, { message: err.message });
                if (err instanceof ForbiddenError)
                    return status(403, { message: err.message });
                if (err instanceof NotFoundError)
                    return status(404, { message: err.message });
                if (err instanceof DomainError)
                    return status(400, { message: err.message });
                return status(500, { message: "Erro interno" });
            }
        },
        {
            params: t.Object({
                companyId: t.String({
                    description: "ID da empresa",
                    example: "550e8400-e29b-41d4-a716-446655440000",
                }),
            }),
            detail: {
                tags: ["Tracking"],
                summary: "Usuários ativos por empresa",
                description:
                    "Retorna os usuários com rastreamento ativo em uma empresa com a última localização conhecida. Acesso restrito ao SYSTEM_ADMIN.",
            },
        },
    );
