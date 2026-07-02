import type { ICompanyRepository } from "@vertice-rastreamento/domain/repositories";

export class ListCompaniesUseCase {
    constructor(private readonly companyRepository: ICompanyRepository) {}

    async execute() {
        return this.companyRepository.findAll();
    }
}
