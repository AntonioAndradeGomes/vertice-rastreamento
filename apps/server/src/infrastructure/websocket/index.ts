import { auth } from "@vertice-rastreamento/auth";
import { roomManager } from "./room-manager";
import { saveLocationUseCase, getSessionUseCase } from "../database";

type WSMessage =
    | { type: "auth"; token: string }
    | {
          type: "location";
          companyId: string;
          latitude: string;
          longitude: string;
          accuracy?: string;
          source: "MOBILE" | "WEB";
      }
    | { type: "join_company"; companyId: string }
    | { type: "leave_company"; companyId: string };

export const wsHandler = {
    open(ws: any) {
        console.log("🔌 Nova conexão WebSocket");
    },

    async message(ws: any, message: string | Buffer) {
        try {
        } catch (err) {
            console.error("❌ Erro no WebSocket:", err);
            ws.send(JSON.stringify({ type: "error", message: "Erro interno" }));
        }
    },
};
