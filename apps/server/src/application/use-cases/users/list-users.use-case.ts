import type { IUserRepository } from "@vertice-rastreamento/domain/repositories";

export class ListUsersUseCase {
    constructor(private readonly userRepository: IUserRepository) {}

    async execute() {
        return this.userRepository.findAll();
    }
}
