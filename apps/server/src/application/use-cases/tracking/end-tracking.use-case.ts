import type { ITrackingRepository } from "@vertice-rastreamento/domain/repositories";
import { NotFoundError } from "@vertice-rastreamento/domain/errors";

export class EndTrackingUseCase {
    constructor(private readonly trackingRepository: ITrackingRepository) {}

    async execute(userId: string) {
        const session = await this.trackingRepository.findActiveSession(userId);
        if (!session) throw new NotFoundError("TrackingSession", userId);
        return this.trackingRepository.endSession(session.id);
    }
}
