import type { ICompanyRepository } from "@vertice-rastreamento/domain/repositories";
import { ConflictError } from "@vertice-rastreamento/domain/errors";

export interface CreateCompanyDTO {
    name: string;
    cnpj: string;
    email: string;
    phone: string;
}

export class CreateCompanyUseCase {
    constructor(private readonly companyRepository: ICompanyRepository) {}

    async execute(dto: CreateCompanyDTO) {
        const existing = await this.companyRepository.findByCnpj(dto.cnpj);
        if (existing) {
            throw new ConflictError("Empresa com esse CNPJ já existe");
        }
        const existingEmail = await this.companyRepository.findByEmail(
            dto.email,
        );
        if (existingEmail) {
            throw new ConflictError("Empresa com esse e-mail já existe");
        }
        return this.companyRepository.create(dto);
    }
}
