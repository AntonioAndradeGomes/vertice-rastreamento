import type { IUserRepository } from "@vertice-rastreamento/domain/repositories";
import { NotFoundError } from "@vertice-rastreamento/domain/errors";

export class GetUserUseCase {
    constructor(private readonly userRepository: IUserRepository) {}

    async execute(id: string) {
        const user = await this.userRepository.findById(id);
        if (!user) throw new NotFoundError("User", id);
        return user;
    }
}
