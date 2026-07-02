import type { DrizzleDb } from "@vertice-rastreamento/db";
import {
    trackingSessions,
    locations,
} from "@vertice-rastreamento/db/schema/tracking";
import type { ITrackingRepository } from "@vertice-rastreamento/domain/repositories";
import type {
    TrackingSessionEntity,
    LocationEntity,
    UserEntity,
} from "@vertice-rastreamento/domain/entities";
import { eq, and, isNull, desc } from "drizzle-orm";
import { NotFoundError } from "@vertice-rastreamento/domain/errors";

export class DrizzleTrackingRepository implements ITrackingRepository {
    constructor(private readonly db: DrizzleDb) {}

    async findActiveSession(
        userId: string,
    ): Promise<TrackingSessionEntity | null> {
        const result = await this.db.query.trackingSessions.findFirst({
            where: and(
                eq(trackingSessions.userId, userId),
                isNull(trackingSessions.endedAt),
            ),
        });
        return result ?? null;
    }

    async startSession(
        data: Omit<TrackingSessionEntity, "endedAt" | "createdAt">,
    ): Promise<TrackingSessionEntity> {
        const activeSession = await this.findActiveSession(data.userId);

        if (activeSession) {
            await this.endSession(activeSession.id);
        }

        const [result] = await this.db
            .insert(trackingSessions)
            .values({
                ...data,
                createdAt: new Date(),
            })
            .returning();

        if (!result) throw new NotFoundError("TrackingSession", data.id);
        return result;
    }

    async endSession(sessionId: string): Promise<TrackingSessionEntity> {
        const existing = await this.db.query.trackingSessions.findFirst({
            where: eq(trackingSessions.id, sessionId),
        });

        if (!existing) throw new NotFoundError("TrackingSession", sessionId);

        const [result] = await this.db
            .update(trackingSessions)
            .set({ endedAt: new Date() })
            .where(eq(trackingSessions.id, sessionId))
            .returning();

        if (!result) throw new NotFoundError("TrackingSession", sessionId);
        return result;
    }

    async findSessionsByUser(userId: string): Promise<TrackingSessionEntity[]> {
        return this.db.query.trackingSessions.findMany({
            where: eq(trackingSessions.userId, userId),
            orderBy: desc(trackingSessions.startedAt),
        });
    }

    async saveLocation(
        data: Omit<LocationEntity, "createdAt">,
    ): Promise<LocationEntity> {
        const [result] = await this.db
            .insert(locations)
            .values({
                ...data,
                createdAt: new Date(),
            })
            .returning();

        if (!result) throw new NotFoundError("Location", data.id);
        return result;
    }

    async findLastLocationByUser(
        userId: string,
    ): Promise<LocationEntity | null> {
        const result = await this.db.query.locations.findFirst({
            where: eq(locations.userId, userId),
            orderBy: desc(locations.recordedAt),
        });
        return result ?? null;
    }

    async findActiveUsersByCompany(
        companyId: string,
    ): Promise<{ user: UserEntity; lastLocation: LocationEntity | null }[]> {
        const activeSessions = await this.db.query.trackingSessions.findMany({
            where: and(
                eq(trackingSessions.companyId, companyId),
                isNull(trackingSessions.endedAt),
            ),
            with: { user: true },
        });

        return Promise.all(
            activeSessions.map(async (session) => ({
                user: session.user,
                lastLocation: await this.findLastLocationByUser(session.userId),
            })),
        );
    }
}
