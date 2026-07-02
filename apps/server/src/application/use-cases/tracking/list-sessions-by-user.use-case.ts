import type { ITrackingRepository } from "@vertice-rastreamento/domain/repositories";

export class ListSessionsByUserUseCase {
    constructor(private readonly trackingRepository: ITrackingRepository) {}

    async execute(userId: string) {
        return this.trackingRepository.findSessionsByUser(userId);
    }
}
