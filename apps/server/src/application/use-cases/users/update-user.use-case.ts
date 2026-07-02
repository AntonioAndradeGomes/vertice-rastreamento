import type { IUserRepository } from "@vertice-rastreamento/domain/repositories";
import type { UserEntity } from "@vertice-rastreamento/domain/entities";

export interface UpdateUserDTO {
    id: string;
    data: Partial<Omit<UserEntity, "id" | "createdAt" | "updatedAt">>;
}

export class UpdateUserUseCase {
    constructor(private readonly userRepository: IUserRepository) {}

    async execute(dto: UpdateUserDTO) {
        return this.userRepository.update(dto.id, dto.data);
    }
}
