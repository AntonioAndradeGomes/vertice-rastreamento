import type { IUserRepository } from "@vertice-rastreamento/domain/repositories";

export class DeleteUserUseCase {
    constructor(private readonly userRepository: IUserRepository) {}

    async execute(id: string) {
        return this.userRepository.delete(id);
    }
}
