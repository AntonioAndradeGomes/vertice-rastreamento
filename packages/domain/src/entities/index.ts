export type SystemRole = "SYSTEM_ADMIN" | "MEMBER";
export type CompanyRole = "COMPANY_ADMIN" | "USER";
export type LocationSource = "MOBILE" | "WEB";

export interface UserEntity {
    id: string;
    name: string;
    email: string;
    cpf: string | null;
    phone: string | null;
    systemRole: SystemRole;
    emailVerified: boolean;
    createdAt: Date;
    updatedAt: Date;
}

export interface CompanyEntity {
    id: string;
    name: string;
    cnpj: string;
    email: string;
    phone: string;
    createdAt: Date;
    updatedAt: Date;
}

export interface UserCompanyEntity {
    userId: string;
    companyId: string;
    role: CompanyRole;
}

export interface TrackingSessionEntity {
    id: string;
    userId: string;
    companyId: string;
    source: LocationSource;
    startedAt: Date;
    endedAt: Date | null;
    createdAt: Date;
}

export interface LocationEntity {
    id: string;
    userId: string;
    companyId: string;
    latitude: string;
    longitude: string;
    accuracy: string | null;
    source: LocationSource;
    recordedAt: Date;
    createdAt: Date;
}
