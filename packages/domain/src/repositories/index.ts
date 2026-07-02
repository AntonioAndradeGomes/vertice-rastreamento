import type {
    UserEntity,
    CompanyEntity,
    UserCompanyEntity,
    CompanyRole,
    TrackingSessionEntity,
    LocationEntity,
} from "../entities";

export interface IUserRepository {
    findById(id: string): Promise<UserEntity | null>;
    findByEmail(email: string): Promise<UserEntity | null>;
    findAll(): Promise<UserEntity[]>;

    update(id: string, data: Partial<UserEntity>): Promise<UserEntity>;
    delete(id: string): Promise<void>;
}

export interface ICompanyRepository {
    findById(id: string): Promise<CompanyEntity | null>;
    findAll(): Promise<CompanyEntity[]>;
    findByUserId(userId: string): Promise<CompanyEntity[]>;
    findByCnpj(cnpj: string): Promise<CompanyEntity | null>;
    findByEmail(email: string): Promise<CompanyEntity | null>;
    create(
        data: Omit<CompanyEntity, "createdAt" | "updatedAt" | "id">,
    ): Promise<CompanyEntity>;
    update(id: string, data: Partial<CompanyEntity>): Promise<CompanyEntity>;
    delete(id: string): Promise<void>;
    addUser(
        userId: string,
        companyId: string,
        role: CompanyRole,
    ): Promise<UserCompanyEntity>;
    removeUser(userId: string, companyId: string): Promise<void>;
    findUsers(
        companyId: string,
    ): Promise<(UserCompanyEntity & { user: UserEntity })[]>;
}

export interface ITrackingRepository {
    findActiveSession(userId: string): Promise<TrackingSessionEntity | null>;
    startSession(
        data: Omit<TrackingSessionEntity, "id" | "endedAt" | "createdAt">,
    ): Promise<TrackingSessionEntity>;
    endSession(sessionId: string): Promise<TrackingSessionEntity>;
    findSessionsByUser(userId: string): Promise<TrackingSessionEntity[]>;
    saveLocation(
        data: Omit<LocationEntity, "createdAt" | "id">,
    ): Promise<LocationEntity>;
    findLastLocationByUser(userId: string): Promise<LocationEntity | null>;
    findActiveUsersByCompany(companyId: string): Promise<
        {
            user: UserEntity;
            lastLocation: LocationEntity | null;
        }[]
    >;
}
