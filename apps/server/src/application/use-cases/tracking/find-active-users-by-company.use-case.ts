import type { ITrackingRepository } from "@vertice-rastreamento/domain/repositories";

export class FindActiveUsersByCompanyUseCase {
    constructor(private readonly trackingRepository: ITrackingRepository) {}

    async execute(companyId: string) {
        return this.trackingRepository.findActiveUsersByCompany(companyId);
    }
}
