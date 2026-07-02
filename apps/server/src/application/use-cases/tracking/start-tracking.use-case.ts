import type { ITrackingRepository } from "@vertice-rastreamento/domain/repositories";
import type { LocationSource } from "@vertice-rastreamento/domain/entities";

export interface StartTrackingDTO {
    userId: string;
    companyId: string;
    source: LocationSource;
}

export class StartTrackingUseCase {
    constructor(private readonly trackingRepository: ITrackingRepository) {}

    async execute(dto: StartTrackingDTO) {
        return this.trackingRepository.startSession({
            ...dto,
            startedAt: new Date(),
        });
    }
}
