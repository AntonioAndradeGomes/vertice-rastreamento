import { auth } from "@vertice-rastreamento/auth";
import { db } from "@vertice-rastreamento/db";
import { user } from "@vertice-rastreamento/db/schema/auth";
import {
    companies,
    userCompanies,
} from "@vertice-rastreamento/db/schema/companies";
import { eq } from "drizzle-orm";

const PASSWORD = "admin123";

async function createUser(data: {
    name: string;
    email: string;
    systemRole: "SYSTEM_ADMIN" | "MEMBER";
    cpf?: string;
    phone?: string;
}) {
    const existing = await db.query.user.findFirst({
        where: eq(user.email, data.email),
    });

    if (existing) {
        console.log(`⏩ Usuário ${data.email} já existe, pulando.`);
        return existing;
    }

    const result = await auth.api.signUpEmail({
        body: {
            name: data.name,
            email: data.email,
            password: PASSWORD,
        },
    });

    if (!result?.user) throw new Error(`Erro ao criar usuário ${data.email}`);

    const [updated] = await db
        .update(user)
        .set({
            systemRole: data.systemRole,
            cpf: data.cpf ?? null,
            phone: data.phone ?? null,
            emailVerified: true,
        })
        .where(eq(user.id, result.user.id))
        .returning();

    if (!updated) throw new Error(`Erro ao atualizar usuário ${data.email}`);

    console.log(`✅ Usuário criado: ${data.email}`);
    return updated;
}

async function createCompany(data: {
    name: string;
    cnpj: string;
    email: string;
    phone: string;
}) {
    const existing = await db.query.companies.findFirst({
        where: eq(companies.cnpj, data.cnpj),
    });

    if (existing) {
        console.log(`⏩ Empresa ${data.name} já existe, pulando.`);
        return existing;
    }

    const [newCompany] = await db
        .insert(companies)
        .values({
            name: data.name,
            cnpj: data.cnpj,
            email: data.email,
            phone: data.phone,
            createdAt: new Date(),
            updatedAt: new Date(),
        })
        .returning();

    if (!newCompany) throw new Error(`Erro ao criar empresa ${data.name}`);

    console.log(`✅ Empresa criada: ${data.name}`);
    return newCompany;
}

async function linkUserToCompany(
    userId: string,
    companyId: string,
    role: "COMPANY_ADMIN" | "USER",
) {
    await db
        .insert(userCompanies)
        .values({ userId, companyId, role })
        .onConflictDoNothing();

    console.log(
        `🔗 Usuário ${userId} vinculado à empresa ${companyId} como ${role}`,
    );
}

async function seed() {
    console.log("🌱 Iniciando seed...\n");

    // --- Usuários ---
    await createUser({
        name: "Administrador do Sistema",
        email: "admin@vertice.com",
        systemRole: "SYSTEM_ADMIN",
    });

    await createUser({
        name: "Admin",
        email: "admin@admin.com",
        systemRole: "SYSTEM_ADMIN",
    });

    const companyAdmin1 = await createUser({
        name: "Carlos Administrador",
        email: "carlos@empresa1.com",
        systemRole: "MEMBER",
        cpf: "111.111.111-11",
        phone: "(82) 99111-1111",
    });

    const companyAdmin2 = await createUser({
        name: "Ana Administradora",
        email: "ana@empresa2.com",
        systemRole: "MEMBER",
        cpf: "222.222.222-22",
        phone: "(82) 99222-2222",
    });

    const user1 = await createUser({
        name: "João Silva",
        email: "joao@empresa1.com",
        systemRole: "MEMBER",
        cpf: "333.333.333-33",
        phone: "(82) 99333-3333",
    });

    const user2 = await createUser({
        name: "Maria Santos",
        email: "maria@empresa1.com",
        systemRole: "MEMBER",
        cpf: "444.444.444-44",
        phone: "(82) 99444-4444",
    });

    const user3 = await createUser({
        name: "Pedro Oliveira",
        email: "pedro@empresa2.com",
        systemRole: "MEMBER",
        cpf: "555.555.555-55",
        phone: "(82) 99555-5555",
    });

    const userMulti = await createUser({
        name: "Lucas Multi-empresa",
        email: "lucas@multi.com",
        systemRole: "MEMBER",
        cpf: "666.666.666-66",
        phone: "(82) 99666-6666",
    });

    // --- Empresas ---
    console.log("");
    const empresa1 = await createCompany({
        name: "Empresa Alpha",
        cnpj: "12.345.678/0001-90",
        email: "contato@alpha.com",
        phone: "(82) 3333-1111",
    });

    const empresa2 = await createCompany({
        name: "Empresa Beta",
        cnpj: "98.765.432/0001-10",
        email: "contato@beta.com",
        phone: "(82) 3333-2222",
    });

    // --- Vínculos ---
    console.log("");
    await linkUserToCompany(companyAdmin1.id, empresa1.id, "COMPANY_ADMIN");
    await linkUserToCompany(user1.id, empresa1.id, "USER");
    await linkUserToCompany(user2.id, empresa1.id, "USER");
    await linkUserToCompany(userMulti.id, empresa1.id, "USER");

    await linkUserToCompany(companyAdmin2.id, empresa2.id, "COMPANY_ADMIN");
    await linkUserToCompany(user3.id, empresa2.id, "USER");
    await linkUserToCompany(userMulti.id, empresa2.id, "USER");

    console.log("\n🎉 Seed concluído com sucesso!");
    console.log("\n📋 Credenciais (todos com senha: admin123):");
    console.log("   admin@vertice.com        → SYSTEM_ADMIN");
    console.log("   admin@admin.com          → SYSTEM_ADMIN");
    console.log("   carlos@empresa1.com      → COMPANY_ADMIN da Empresa Alpha");
    console.log("   ana@empresa2.com         → COMPANY_ADMIN da Empresa Beta");
    console.log("   joao@empresa1.com        → USER da Empresa Alpha");
    console.log("   maria@empresa1.com       → USER da Empresa Alpha");
    console.log("   pedro@empresa2.com       → USER da Empresa Beta");
    console.log("   lucas@multi.com          → USER da Empresa Alpha e Beta");

    process.exit(0);
}

seed().catch((err) => {
    console.error("❌ Erro no seed:", err);
    process.exit(1);
});
