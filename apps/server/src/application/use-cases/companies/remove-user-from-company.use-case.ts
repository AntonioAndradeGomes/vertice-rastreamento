import {
    ForbiddenError,
    NotFoundError,
} from "@vertice-rastreamento/domain/errors";
import type { ICompanyRepository } from "@vertice-rastreamento/domain/repositories";

export interface RemoveUserFromCompanyByRoleDTO {
    requestingUserId: string;
    requestingUserSystemRole: string;
    companyId: string;
    targetUserId: string;
}
export class RemoveUserFromCompanyUseCase {
    constructor(private readonly companyRepository: ICompanyRepository) {}

    async execute(dto: RemoveUserFromCompanyByRoleDTO) {
        const isSystemAdmin = dto.requestingUserSystemRole === "SYSTEM_ADMIN";

        const users = await this.companyRepository.findUsers(dto.companyId);
        const targetUserInCompany = users.find(
            (u) => u.userId === dto.targetUserId,
        );
        if (!targetUserInCompany)
            throw new NotFoundError("UserCompany", dto.targetUserId);

        if (!isSystemAdmin) {
            // verifica se o solicitante é COMPANY_ADMIN dessa empresa
            const requestingUserInCompany = users.find(
                (u) => u.userId === dto.requestingUserId,
            );
            if (
                !requestingUserInCompany ||
                requestingUserInCompany.role !== "COMPANY_ADMIN"
            ) {
                throw new ForbiddenError();
            }

            // COMPANY_ADMIN só pode remover usuários com role USER
            if (targetUserInCompany.role !== "USER") {
                throw new ForbiddenError();
            }
        }

        return this.companyRepository.removeUser(
            dto.targetUserId,
            dto.companyId,
        );
    }
}
