import { relations } from "drizzle-orm";
import {
    pgTable,
    text,
    timestamp,
    index,
    pgEnum,
    uuid,
} from "drizzle-orm/pg-core";
import { user } from "./auth";

export const companyRoleEnum = pgEnum("company_role", [
    "COMPANY_ADMIN",
    "USER",
]);

export const companies = pgTable("companies", {
    id: uuid("id").primaryKey().defaultRandom(),
    name: text("name").notNull(),
    cnpj: text("cnpj").notNull().unique(),
    email: text("email").notNull(),
    phone: text("phone").notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at")
        .defaultNow()
        .$onUpdate(() => new Date())
        .notNull(),
});

export const userCompanies = pgTable(
    "user_companies",
    {
        userId: text("user_id")
            .notNull()
            .references(() => user.id, { onDelete: "cascade" }),
        companyId: uuid("company_id")
            .notNull()
            .references(() => companies.id, { onDelete: "cascade" }),
        role: companyRoleEnum("role").notNull().default("USER"),
    },
    (table) => [
        index("user_companies_userId_idx").on(table.userId),
        index("user_companies_companyId_idx").on(table.companyId),
    ],
);

export const companiesRelations = relations(companies, ({ many }) => ({
    userCompanies: many(userCompanies),
}));

export const userCompaniesRelations = relations(userCompanies, ({ one }) => ({
    user: one(user, {
        fields: [userCompanies.userId],
        references: [user.id],
    }),
    company: one(companies, {
        fields: [userCompanies.companyId],
        references: [companies.id],
    }),
}));
