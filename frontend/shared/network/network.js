import { API_BASE } from "../config/config.js";
import { guestId } from "../guest-manager.js";
import { bots } from "../bots.js";
import { sendMessage } from "./websocket.js";

export const network = {
    reqGameCreation(opponents, gameType = 'matatu') {
        if (!opponents) {
            const i = Math.floor(Math.random() * bots.length);
            opponents = [bots[i]];
        }

        return sendMessage({
            path: '/api/game-sessions',
            gameType,
            action: 'create',
            mode: 'computer',
            playerId: guestId,
            opponents
        });
    },

    async getBotsData() {
        const res = await fetch(`${API_BASE}/api/bots`);
        if (!res.ok) {
            console.error(res);
            return 'failed';
        }
        return res.json();
    }
};
