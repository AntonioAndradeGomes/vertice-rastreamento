import { auth } from "@vertice-rastreamento/auth";
import type { SystemRole } from "@vertice-rastreamento/domain/entities";
import { UnauthorizedError } from "@vertice-rastreamento/domain/errors";

export class GetSessionUseCase {
    async execute(request: Request) {
        const session = await auth.api.getSession({ headers: request.headers });
        if (!session) throw new UnauthorizedError();
        return session;
    }
}

export class RequireRoleUseCase {
    constructor(private readonly getSessionUseCase: GetSessionUseCase) {}

    async execute(request: Request, roles: SystemRole[]) {
        const session = await this.getSessionUseCase.execute(request);
        if (!roles.includes(session.user.systemRole as SystemRole)) {
            throw new UnauthorizedError();
        }
        return session;
    }
}
