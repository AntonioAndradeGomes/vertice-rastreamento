import type { ServerWebSocket } from "bun";

export interface WSClient {
    ws: ServerWebSocket<unknown>;
    userId: string;
    userName: string;
    companies: Set<string>;
}

export class RoomManager {
    //quem está conectado - Um dicionário onde a chave é o userId e o valor é o cliente conectado com seu WebSocket, nome e em quais empresas está.
    private clients = new Map<string, WSClient>();

    //quem está ouvindo cada empresasim
    private rooms = new Map<string, Set<string>>();

    addClient(ws: ServerWebSocket<unknown>, userId: string, userName: string) {
        this.clients.set(userId, {
            ws,
            userId,
            userName,
            companies: new Set(),
        });
    }

    removeClient(userId: string) {
        const client = this.clients.get(userId);
        if (!client) return;

        // remove de todas as rooms
        for (const companyId of client.companies) {
            this.leaveRoom(userId, companyId);
        }

        this.clients.delete(userId);
    }

    joinRoom(userId: string, companyId: string) {
        const client = this.clients.get(userId);
        if (!client) return;

        if (!this.rooms.has(companyId)) {
            this.rooms.set(companyId, new Set());
        }

        this.rooms.get(companyId)!.add(userId);
        client.companies.add(companyId);
    }

    leaveRoom(userId: string, companyId: string) {
        const room = this.rooms.get(companyId);
        if (room) {
            room.delete(userId);
            if (room.size === 0) this.rooms.delete(companyId);
        }

        const client = this.clients.get(userId);
        if (client) client.companies.delete(companyId);
    }

    broadcastToRoom(
        companyId: string,
        message: unknown,
        excludeUserId?: string,
    ) {
        const room = this.rooms.get(companyId);
        if (!room) return;

        const payload = JSON.stringify(message);

        for (const userId of room) {
            if (userId === excludeUserId) continue;
            const client = this.clients.get(userId);
            if (client) client.ws.send(payload);
        }
    }

    getClient(userId: string): WSClient | undefined {
        return this.clients.get(userId);
    }

    hasClient(userId: string): boolean {
        return this.clients.has(userId);
    }
}

export const roomManager = new RoomManager();
