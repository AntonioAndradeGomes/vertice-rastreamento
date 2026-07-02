import type { DrizzleDb } from "@vertice-rastreamento/db";
import {
    companies,
    userCompanies,
} from "@vertice-rastreamento/db/schema/companies";
import type { ICompanyRepository } from "@vertice-rastreamento/domain/repositories";
import type {
    CompanyEntity,
    UserCompanyEntity,
    UserEntity,
    CompanyRole,
} from "@vertice-rastreamento/domain/entities";
import { and, eq } from "drizzle-orm";
import {
    NotFoundError,
    ConflictError,
} from "@vertice-rastreamento/domain/errors";

export class DrizzleCompanyRepository implements ICompanyRepository {
    constructor(private readonly db: DrizzleDb) {}

    async findByEmail(email: string): Promise<CompanyEntity | null> {
        const result = await this.db.query.companies.findFirst({
            where: eq(companies.email, email),
        });
        return result ?? null;
    }

    async findByCnpj(cnpj: string): Promise<CompanyEntity | null> {
        const result = await this.db.query.companies.findFirst({
            where: eq(companies.cnpj, cnpj),
        });
        return result ?? null;
    }

    async findById(id: string): Promise<CompanyEntity | null> {
        const result = await this.db.query.companies.findFirst({
            where: eq(companies.id, id),
        });
        return result ?? null;
    }
    async findAll(): Promise<CompanyEntity[]> {
        return this.db.query.companies.findMany();
    }

    async findByUserId(userId: string): Promise<CompanyEntity[]> {
        const userCompaniesList = await this.db.query.userCompanies.findMany({
            where: eq(userCompanies.userId, userId),
            with: {
                company: true,
            },
        });

        return userCompaniesList.map((uc) => uc.company);
    }

    async create(
        data: Omit<CompanyEntity, "createdAt" | "updatedAt">,
    ): Promise<CompanyEntity> {
        const [result] = await this.db
            .insert(companies)
            .values({
                ...data,
                createdAt: new Date(),
                updatedAt: new Date(),
            })
            .returning();
        if (!result) throw new ConflictError("Erro ao criar empresa");
        return result;
    }

    async update(
        id: string,
        data: Partial<CompanyEntity>,
    ): Promise<CompanyEntity> {
        const existing = await this.db.query.companies.findFirst({
            where: eq(companies.id, id),
        });

        if (!existing) throw new NotFoundError("Company", id);

        const [result] = await this.db
            .update(companies)
            .set({ ...data, updatedAt: new Date() })
            .where(eq(companies.id, id))
            .returning();

        if (!result) throw new NotFoundError("Company", id);
        return result;
    }

    async delete(id: string): Promise<void> {
        const existing = await this.db.query.companies.findFirst({
            where: eq(companies.id, id),
        });

        if (!existing) throw new NotFoundError("Company", id);

        await this.db.delete(companies).where(eq(companies.id, id));
    }

    async addUser(
        userId: string,
        companyId: string,
        role: CompanyRole,
    ): Promise<UserCompanyEntity> {
        const [result] = await this.db
            .insert(userCompanies)
            .values({ userId, companyId, role })
            .returning();

        if (!result)
            throw new ConflictError("Erro ao adicionar usuário à empresa");
        return result;
    }

    async removeUser(userId: string, companyId: string): Promise<void> {
        const existing = await this.db.query.userCompanies.findFirst({
            where: and(
                eq(userCompanies.userId, userId),
                eq(userCompanies.companyId, companyId),
            ),
        });

        if (!existing) throw new NotFoundError("UserCompany", userId);

        await this.db
            .delete(userCompanies)
            .where(
                and(
                    eq(userCompanies.userId, userId),
                    eq(userCompanies.companyId, companyId),
                ),
            );
    }

    async findUsers(
        companyId: string,
    ): Promise<(UserCompanyEntity & { user: UserEntity })[]> {
        const existing = await this.db.query.companies.findFirst({
            where: eq(companies.id, companyId),
        });

        if (!existing) throw new NotFoundError("Company", companyId);

        const result = await this.db.query.userCompanies.findMany({
            where: eq(userCompanies.companyId, companyId),
            with: { user: true },
        });
        return result.map((r) => ({
            userId: r.userId,
            companyId: r.companyId,
            role: r.role,
            user: r.user,
        }));
    }
}
