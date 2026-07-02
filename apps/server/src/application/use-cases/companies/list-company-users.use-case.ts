import { ForbiddenError } from "@vertice-rastreamento/domain/errors";
import type { ICompanyRepository } from "@vertice-rastreamento/domain/repositories";

export interface GetCompanyUsersByRoleDTO {
    requestingUserId: string;
    requestingUserSystemRole: string;
    companyId: string;
}

export class ListCompanyUsersUseCase {
    constructor(private readonly companyRepository: ICompanyRepository) {}

    async execute(dto: GetCompanyUsersByRoleDTO) {
        const isSystemAdmin = dto.requestingUserSystemRole === "SYSTEM_ADMIN";
        if (!isSystemAdmin) {
            const userCompanies = await this.companyRepository.findByUserId(
                dto.requestingUserId,
            );
            const company = userCompanies.find((c) => c.id === dto.companyId);
            if (!company) throw new ForbiddenError();

            const users = await this.companyRepository.findUsers(dto.companyId);
            const userInCompany = users.find(
                (u) => u.userId === dto.requestingUserId,
            );
            if (!userInCompany || userInCompany.role !== "COMPANY_ADMIN") {
                throw new ForbiddenError();
            }
        }
        return this.companyRepository.findUsers(dto.companyId);
    }
}
