import type { ICompanyRepository } from "@vertice-rastreamento/domain/repositories";

export class DeleteCompanyUseCase {
    constructor(private readonly companyRepository: ICompanyRepository) {}

    async execute(id: string) {
        return this.companyRepository.delete(id);
    }
}
