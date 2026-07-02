import Elysia, { t } from "elysia";
import {
    listUsersUseCase,
    getUserUseCase,
    updateUserUseCase,
    deleteUserUseCase,
    requireRoleUseCase,
    getSessionUseCase,
} from "../../../infrastructure/database";
import {
    DomainError,
    NotFoundError,
    ForbiddenError,
    UnauthorizedError,
} from "@vertice-rastreamento/domain/errors";

export const usersRoutes = new Elysia({ prefix: "/users" })
    .get(
        "/",
        async ({ request, status }) => {
            console.log("List users request received");
            try {
                await requireRoleUseCase.execute(request, ["SYSTEM_ADMIN"]);
                return listUsersUseCase.execute();
            } catch (err) {
                if (err instanceof UnauthorizedError)
                    return status(401, { message: err.message });
                if (err instanceof ForbiddenError)
                    return status(403, { message: err.message });
                if (err instanceof DomainError)
                    return status(400, { message: err.message });
                return status(500, { message: "Erro interno" });
            }
        },
        {
            detail: {
                tags: ["Users"],
                summary: "Listar usuários",
                description:
                    "Retorna todos os usuários da plataforma. Acesso restrito ao SYSTEM_ADMIN.",
            },
        },
    )
    .get(
        "/:id",
        async ({ request, params, status }) => {
            try {
                await requireRoleUseCase.execute(request, ["SYSTEM_ADMIN"]);
                return getUserUseCase.execute(params.id);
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
            detail: {
                tags: ["Users"],
                summary: "Buscar usuário",
                description:
                    "Retorna um usuário pelo ID. Acesso restrito ao SYSTEM_ADMIN.",
            },
        },
    )
    .patch(
        "/:id",
        async ({ request, params, body, status }) => {
            try {
                const session = await getSessionUseCase.execute(request);

                const isSelf = session.user.id === params.id;
                const isAdmin = session.user.systemRole === "SYSTEM_ADMIN";

                if (!isSelf && !isAdmin) {
                    return status(403, { message: "Acesso negado" });
                }

                // só SYSTEM_ADMIN pode alterar o systemRole
                if (!isAdmin && body.systemRole) {
                    return status(403, {
                        message: "Você não pode alterar seu próprio role",
                    });
                }

                return updateUserUseCase.execute({ id: params.id, data: body });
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
            body: t.Object({
                name: t.Optional(t.String()),
                email: t.Optional(t.String()),
                cpf: t.Optional(t.String()),
                phone: t.Optional(t.String()),
                systemRole: t.Optional(
                    t.Union([t.Literal("SYSTEM_ADMIN"), t.Literal("MEMBER")]),
                ),
            }),
            detail: {
                tags: ["Users"],
                summary: "Atualizar usuário",
                description:
                    "Atualiza os dados de um usuário. SYSTEM_ADMIN pode atualizar qualquer usuário. Usuário comum pode atualizar apenas os próprios dados, exceto o systemRole.",
            },
        },
    )
    .delete(
        "/:id",
        async ({ request, params, status }) => {
            try {
                await requireRoleUseCase.execute(request, ["SYSTEM_ADMIN"]);
                await deleteUserUseCase.execute(params.id);
                return { message: "Usuário deletado com sucesso" };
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
            detail: {
                tags: ["Users"],
                summary: "Deletar usuário",
                description:
                    "Remove um usuário da plataforma. Acesso restrito ao SYSTEM_ADMIN.",
            },
        },
    );
