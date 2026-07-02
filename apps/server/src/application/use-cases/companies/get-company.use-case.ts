import type { ICompanyRepository } from "@vertice-rastreamento/domain/repositories";
import { NotFoundError } from "@vertice-rastreamento/domain/errors";

export class GetCompanyUseCase {
    constructor(private readonly companyRepository: ICompanyRepository) {}

    async execute(id: string) {
        const company = await this.companyRepository.findById(id);
        if (!company) throw new NotFoundError("Company", id);
        return company;
    }
}
