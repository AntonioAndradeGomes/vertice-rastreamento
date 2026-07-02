import Elysia, { t } from "elysia";
import {
    listCompaniesUseCase,
    getCompanyUseCase,
    createCompanyUseCase,
    updateCompanyUseCase,
    deleteCompanyUseCase,
    addUserToCompanyUseCase,
    removeUserFromCompanyUseCase,
    listCompanyUsersUseCase,
    requireRoleUseCase,
    getSessionUseCase,
} from "../../../infrastructure/database";
import {
    DomainError,
    NotFoundError,
    ForbiddenError,
    UnauthorizedError,
    ConflictError,
} from "@vertice-rastreamento/domain/errors";

export const companiesRoutes = new Elysia({ prefix: "/companies" })
    .get(
        "/",
        async ({ request, status }) => {
            try {
                await requireRoleUseCase.execute(request, ["SYSTEM_ADMIN"]);
                return listCompaniesUseCase.execute();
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
                tags: ["Companies"],
                summary: "Listar empresas",
                description:
                    "Retorna todas as empresas da plataforma. Acesso restrito ao SYSTEM_ADMIN.",
                responses: {
                    200: {
                        description: "Lista de empresas retornada com sucesso",
                    },
                    401: { description: "Não autenticado" },
                    403: { description: "Acesso negado" },
                },
            },
        },
    )
    .get(
        "/:id",
        async ({ request, params, status }) => {
            try {
                await requireRoleUseCase.execute(request, ["SYSTEM_ADMIN"]);
                return getCompanyUseCase.execute(params.id);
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
                tags: ["Companies"],
                summary: "Buscar empresa por ID",
                description:
                    "Retorna uma empresa pelo ID. Acesso restrito ao SYSTEM_ADMIN.",
            },
            params: t.Object({
                id: t.String({
                    description: "ID da empresa",
                    example: "550e8400-e29b-41d4-a716-446655440000",
                }),
            }),
        },
    )
    .post(
        "/",
        async ({ request, body, status }) => {
            try {
                await requireRoleUseCase.execute(request, ["SYSTEM_ADMIN"]);
                return createCompanyUseCase.execute(body);
            } catch (err) {
                if (err instanceof UnauthorizedError)
                    return status(401, { message: err.message });
                if (err instanceof ForbiddenError)
                    return status(403, { message: err.message });
                if (err instanceof ConflictError)
                    return status(409, { message: err.message });
                if (err instanceof DomainError)
                    return status(400, { message: err.message });
                return status(500, { message: "Erro interno" });
            }
        },
        {
            body: t.Object({
                name: t.String(),
                cnpj: t.String(),
                email: t.String(),
                phone: t.String(),
            }),
            detail: {
                tags: ["Companies"],
                summary: "Criar empresa",
                description:
                    "Cria uma nova empresa. Acesso restrito ao SYSTEM_ADMIN.",
            },
        },
    )
    .patch(
        "/:id",
        async ({ request, params, body, status }) => {
            try {
                await requireRoleUseCase.execute(request, ["SYSTEM_ADMIN"]);
                return updateCompanyUseCase.execute({
                    id: params.id,
                    data: body,
                });
            } catch (err) {
                if (err instanceof UnauthorizedError)
                    return status(401, { message: err.message });
                if (err instanceof ForbiddenError)
                    return status(403, { message: err.message });
                if (err instanceof NotFoundError)
                    return status(404, { message: err.message });
                if (err instanceof ConflictError)
                    return status(409, { message: err.message });
                if (err instanceof DomainError)
                    return status(400, { message: err.message });
                return status(500, { message: "Erro interno" });
            }
        },
        {
            body: t.Object({
                name: t.Optional(t.String()),
                cnpj: t.Optional(t.String()),
                email: t.Optional(t.String()),
                phone: t.Optional(t.String()),
            }),
            detail: {
                tags: ["Companies"],
                summary: "Atualizar empresa",
                description:
                    "Atualiza os dados de uma empresa. Acesso restrito ao SYSTEM_ADMIN.",
            },
        },
    )
    .delete(
        "/:id",
        async ({ request, params, status }) => {
            try {
                await requireRoleUseCase.execute(request, ["SYSTEM_ADMIN"]);
                await deleteCompanyUseCase.execute(params.id);
                return { message: "Empresa deletada com sucesso" };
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
                tags: ["Companies"],
                summary: "Deletar empresa",
                description:
                    "Remove uma empresa da plataforma. Acesso restrito ao SYSTEM_ADMIN.",
            },
        },
    )
    .get(
        "/:id/users",
        async ({ request, params, status }) => {
            try {
                const session = await getSessionUseCase.execute(request);
                return listCompanyUsersUseCase.execute({
                    requestingUserId: session.user.id,
                    requestingUserSystemRole: session.user.systemRole,
                    companyId: params.id,
                });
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
                tags: ["Companies"],
                summary: "Listar usuários da empresa",
                description:
                    "Retorna todos os usuários vinculados a uma empresa. Acesso permitido ao SYSTEM_ADMIN e ao COMPANY_ADMIN da empresa.",
            },
        },
    )
    .post(
        "/:id/users",
        async ({ request, params, body, status }) => {
            try {
                const session = await getSessionUseCase.execute(request);
                return addUserToCompanyUseCase.execute({
                    requestingUserId: session.user.id,
                    requestingUserSystemRole: session.user.systemRole,
                    companyId: params.id,
                    targetUserId: body.userId,
                    role: body.role,
                });
            } catch (err) {
                if (err instanceof UnauthorizedError)
                    return status(401, { message: err.message });
                if (err instanceof ForbiddenError)
                    return status(403, { message: err.message });
                if (err instanceof NotFoundError)
                    return status(404, { message: err.message });
                if (err instanceof ConflictError)
                    return status(409, { message: err.message });
                if (err instanceof DomainError)
                    return status(400, { message: err.message });
                return status(500, { message: "Erro interno" });
            }
        },
        {
            params: t.Object({
                id: t.String({ description: "ID da empresa" }),
            }),
            body: t.Object({
                userId: t.String(),
                role: t.Union([t.Literal("COMPANY_ADMIN"), t.Literal("USER")]),
            }),
            detail: {
                tags: ["Companies"],
                summary: "Adicionar usuário à empresa",
                description:
                    "Vincula um usuário a uma empresa. SYSTEM_ADMIN pode definir qualquer role. COMPANY_ADMIN só pode adicionar usuários com role USER.",
            },
        },
    )
    .delete(
        "/:id/users/:userId",
        async ({ request, params, status }) => {
            try {
                const session = await getSessionUseCase.execute(request);
                await removeUserFromCompanyUseCase.execute({
                    requestingUserId: session.user.id,
                    requestingUserSystemRole: session.user.systemRole,
                    companyId: params.id,
                    targetUserId: params.userId,
                });
                return { message: "Usuário removido da empresa com sucesso" };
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
                id: t.String({ description: "ID da empresa" }),
                userId: t.String({
                    description: "ID do usuário a ser removido",
                }),
            }),
            detail: {
                tags: ["Companies"],
                summary: "Remover usuário da empresa",
                description:
                    "Desvincula um usuário de uma empresa. SYSTEM_ADMIN pode remover qualquer usuário. COMPANY_ADMIN só pode remover usuários com role USER.",
            },
        },
    );
