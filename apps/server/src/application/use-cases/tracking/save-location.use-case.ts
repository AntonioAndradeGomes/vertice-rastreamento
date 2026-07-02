import type { ITrackingRepository } from "@vertice-rastreamento/domain/repositories";
import type { LocationSource } from "@vertice-rastreamento/domain/entities";
import { NotFoundError } from "@vertice-rastreamento/domain/errors";

export interface SaveLocationDTO {
    userId: string;
    companyId: string;
    latitude: string;
    longitude: string;
    accuracy: string | null;
    source: LocationSource;
}

export class SaveLocationUseCase {
    constructor(private readonly trackingRepository: ITrackingRepository) {}

    async execute(dto: SaveLocationDTO) {
        const activeSession = await this.trackingRepository.findActiveSession(
            dto.userId,
        );
        if (!activeSession)
            throw new NotFoundError("TrackingSession", dto.userId);

        return this.trackingRepository.saveLocation({
            ...dto,
            recordedAt: new Date(),
        });
    }
}
