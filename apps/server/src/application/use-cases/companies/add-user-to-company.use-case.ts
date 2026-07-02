import type { ICompanyRepository } from "@vertice-rastreamento/domain/repositories";
import type { CompanyRole } from "@vertice-rastreamento/domain/entities";
import {
    ConflictError,
    ForbiddenError,
} from "@vertice-rastreamento/domain/errors";

export interface AddUserToCompanyDTO {
    requestingUserId: string;
    requestingUserSystemRole: string;
    companyId: string;
    targetUserId: string;
    role: CompanyRole;
}

export class AddUserToCompanyUseCase {
    constructor(private readonly companyRepository: ICompanyRepository) {}

    async execute(dto: AddUserToCompanyDTO) {
        const isSystemAdmin = dto.requestingUserSystemRole === "SYSTEM_ADMIN";
        if (!isSystemAdmin) {
            // verifica se o solicitante é COMPANY_ADMIN dessa empresa
            const userCompanies = await this.companyRepository.findByUserId(
                dto.requestingUserId,
            );
            const company = userCompanies.find((c) => c.id === dto.companyId);
            if (!company) throw new ForbiddenError();

            const users = await this.companyRepository.findUsers(dto.companyId);
            const requestingUserInCompany = users.find(
                (u) => u.userId === dto.requestingUserId,
            );
            if (
                !requestingUserInCompany ||
                requestingUserInCompany.role !== "COMPANY_ADMIN"
            ) {
                throw new ForbiddenError();
            }

            // COMPANY_ADMIN só pode adicionar com role USER
            if (dto.role !== "USER") {
                throw new ForbiddenError();
            }
        }
        const users = await this.companyRepository.findUsers(dto.companyId);
        const already = users.find((u) => u.userId === dto.targetUserId);
        if (already)
            throw new ConflictError("Usuário já pertence a essa empresa");

        return this.companyRepository.addUser(
            dto.targetUserId,
            dto.companyId,
            dto.role,
        );
    }
}
