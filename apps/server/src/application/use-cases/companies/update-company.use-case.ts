import type { ICompanyRepository } from "@vertice-rastreamento/domain/repositories";
import type { CompanyEntity } from "@vertice-rastreamento/domain/entities";
import { ConflictError } from "@vertice-rastreamento/domain/errors";

export interface UpdateCompanyDTO {
    id: string;
    data: Partial<Omit<CompanyEntity, "id" | "createdAt" | "updatedAt">>;
}

export class UpdateCompanyUseCase {
    constructor(private readonly companyRepository: ICompanyRepository) {}

    async execute(dto: UpdateCompanyDTO) {
        if (dto.data.cnpj) {
            const existingCnpj = await this.companyRepository.findByCnpj(
                dto.data.cnpj,
            );
            if (existingCnpj && existingCnpj.id !== dto.id) {
                throw new ConflictError("Empresa com esse CNPJ já existe");
            }
        }

        if (dto.data.email) {
            const existingEmail = await this.companyRepository.findByEmail(
                dto.data.email,
            );
            if (existingEmail && existingEmail.id !== dto.id) {
                throw new ConflictError("Empresa com esse e-mail já existe");
            }
        }
        return this.companyRepository.update(dto.id, dto.data);
    }
}
