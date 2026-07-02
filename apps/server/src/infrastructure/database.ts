import { createDb } from "@vertice-rastreamento/db";
import { DrizzleUserRepository } from "./repositories/user.repository";
import { DrizzleCompanyRepository } from "./repositories/company.repository";
import { DrizzleTrackingRepository } from "./repositories/tracking.repository";
import {
    GetSessionUseCase,
    RequireRoleUseCase,
} from "../application/use-cases/auth/get-session.use-case";
import { ListUsersUseCase } from "../application/use-cases/users/list-users.use-case";
import { GetUserUseCase } from "../application/use-cases/users/get-user.use-case";
import { UpdateUserUseCase } from "../application/use-cases/users/update-user.use-case";
import { DeleteUserUseCase } from "../application/use-cases/users/delete-user.use-case";
import { ListCompaniesUseCase } from "../application/use-cases/companies/list-companies.use-case";
import { GetCompanyUseCase } from "../application/use-cases/companies/get-company.use-case";
import { CreateCompanyUseCase } from "../application/use-cases/companies/create-company.use-case";
import { UpdateCompanyUseCase } from "../application/use-cases/companies/update-company.use-case";
import { DeleteCompanyUseCase } from "../application/use-cases/companies/delete-company.use-case";
import { AddUserToCompanyUseCase } from "../application/use-cases/companies/add-user-to-company.use-case";
import { RemoveUserFromCompanyUseCase } from "../application/use-cases/companies/remove-user-from-company.use-case";
import { ListCompanyUsersUseCase } from "../application/use-cases/companies/list-company-users.use-case";
import { StartTrackingUseCase } from "../application/use-cases/tracking/start-tracking.use-case";
import { EndTrackingUseCase } from "../application/use-cases/tracking/end-tracking.use-case";
import { SaveLocationUseCase } from "../application/use-cases/tracking/save-location.use-case";
import { ListSessionsByUserUseCase } from "../application/use-cases/tracking/list-sessions-by-user.use-case";
import { FindActiveUsersByCompanyUseCase } from "../application/use-cases/tracking/find-active-users-by-company.use-case";

const db = createDb();

const userRepository = new DrizzleUserRepository(db);
const companyRepository = new DrizzleCompanyRepository(db);
const trackingRepository = new DrizzleTrackingRepository(db);

export const getSessionUseCase = new GetSessionUseCase();
export const requireRoleUseCase = new RequireRoleUseCase(getSessionUseCase);

export const listUsersUseCase = new ListUsersUseCase(userRepository);
export const getUserUseCase = new GetUserUseCase(userRepository);
export const updateUserUseCase = new UpdateUserUseCase(userRepository);
export const deleteUserUseCase = new DeleteUserUseCase(userRepository);

export const listCompaniesUseCase = new ListCompaniesUseCase(companyRepository);
export const getCompanyUseCase = new GetCompanyUseCase(companyRepository);
export const createCompanyUseCase = new CreateCompanyUseCase(companyRepository);
export const updateCompanyUseCase = new UpdateCompanyUseCase(companyRepository);
export const deleteCompanyUseCase = new DeleteCompanyUseCase(companyRepository);
export const addUserToCompanyUseCase = new AddUserToCompanyUseCase(
    companyRepository,
);
export const removeUserFromCompanyUseCase = new RemoveUserFromCompanyUseCase(
    companyRepository,
);
export const listCompanyUsersUseCase = new ListCompanyUsersUseCase(
    companyRepository,
);

export const startTrackingUseCase = new StartTrackingUseCase(
    trackingRepository,
);
export const endTrackingUseCase = new EndTrackingUseCase(trackingRepository);
export const saveLocationUseCase = new SaveLocationUseCase(trackingRepository);
export const listSessionsByUserUseCase = new ListSessionsByUserUseCase(
    trackingRepository,
);
export const findActiveUsersByCompanyUseCase =
    new FindActiveUsersByCompanyUseCase(trackingRepository);
