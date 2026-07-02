export class DomainError extends Error {
    constructor(message: string) {
        super(message);
        this.name = this.constructor.name;
    }
}

export class NotFoundError extends DomainError {
    constructor(entity: string, id: string) {
        super(`${entity} com id ${id} não encontrado`);
    }
}

export class UnauthorizedError extends DomainError {
    constructor() {
        super("Não autorizado");
    }
}

export class ForbiddenError extends DomainError {
    constructor() {
        super("Acesso negado");
    }
}

export class ConflictError extends DomainError {
    constructor(message: string) {
        super(message);
    }
}

export class ValidationError extends DomainError {
    constructor(message: string) {
        super(message);
    }
}
