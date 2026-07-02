import type { DrizzleDb } from "@vertice-rastreamento/db";
import { user } from "@vertice-rastreamento/db/schema/auth";
import type { UserEntity } from "@vertice-rastreamento/domain/entities";
import type { IUserRepository } from "@vertice-rastreamento/domain/repositories";
import { NotFoundError } from "@vertice-rastreamento/domain/errors";
import { eq } from "drizzle-orm";

export class DrizzleUserRepository implements IUserRepository {
    constructor(private readonly db: DrizzleDb) {}
    async findById(id: string): Promise<UserEntity | null> {
        const result = await this.db.query.user.findFirst({
            where: eq(user.id, id),
        });
        return result ?? null;
    }

    async findByEmail(email: string): Promise<UserEntity | null> {
        const result = await this.db.query.user.findFirst({
            where: eq(user.email, email),
        });
        return result ?? null;
    }

    async findAll(): Promise<UserEntity[]> {
        return this.db.query.user.findMany();
    }

    async update(id: string, data: Partial<UserEntity>): Promise<UserEntity> {
        const [result] = await this.db
            .update(user)
            .set({ ...data, updatedAt: new Date() })
            .where(eq(user.id, id))
            .returning();

        if (!result) throw new NotFoundError("User", id);
        return result;
    }

    async delete(id: string): Promise<void> {
        const existing = await this.db.query.user.findFirst({
            where: eq(user.id, id),
        });

        if (!existing) throw new NotFoundError("User", id);

        await this.db.delete(user).where(eq(user.id, id));
    }
}
