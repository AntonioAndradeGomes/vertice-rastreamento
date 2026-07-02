import { relations } from "drizzle-orm";
import {
    pgTable,
    text,
    timestamp,
    numeric,
    pgEnum,
    uuid,
} from "drizzle-orm/pg-core";
import { user } from "./auth";
import { companies } from "./companies";

export const locationSourceEnum = pgEnum("location_source", ["MOBILE", "WEB"]);
export const sessionSourceEnum = pgEnum("session_source", ["MOBILE", "WEB"]);

export const trackingSessions = pgTable("tracking_sessions", {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: text("user_id")
        .notNull()
        .references(() => user.id, { onDelete: "cascade" }),
    companyId: uuid("company_id")
        .notNull()
        .references(() => companies.id, { onDelete: "cascade" }),
    source: sessionSourceEnum("source").notNull(),
    startedAt: timestamp("started_at").defaultNow().notNull(),
    endedAt: timestamp("ended_at"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const locations = pgTable("locations", {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: text("user_id")
        .notNull()
        .references(() => user.id, { onDelete: "cascade" }),
    companyId: uuid("company_id")
        .notNull()
        .references(() => companies.id, { onDelete: "cascade" }),
    latitude: numeric("latitude", { precision: 10, scale: 7 }).notNull(),
    longitude: numeric("longitude", { precision: 10, scale: 7 }).notNull(),
    accuracy: numeric("accuracy", { precision: 10, scale: 2 }),
    source: locationSourceEnum("source").notNull(),
    recordedAt: timestamp("recorded_at").notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const trackingSessionsRelations = relations(
    trackingSessions,
    ({ one }) => ({
        user: one(user, {
            fields: [trackingSessions.userId],
            references: [user.id],
        }),
        company: one(companies, {
            fields: [trackingSessions.companyId],
            references: [companies.id],
        }),
    }),
);

export const locationsRelations = relations(locations, ({ one }) => ({
    user: one(user, {
        fields: [locations.userId],
        references: [user.id],
    }),
    company: one(companies, {
        fields: [locations.companyId],
        references: [companies.id],
    }),
}));
