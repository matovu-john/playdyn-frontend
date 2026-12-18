import {API_BASE} from "../config/config.js";
import {guestId} from "../guest-manager.js";
import {bots} from "../bots.js";

export const network = {
    async reqGameCreation(opponents) {
        if (!opponents) {
            const i = Math.floor(Math.random() * bots.length);
            opponents = [bots[i]];
        }

        const res = await fetch(`${API_BASE}/api/game-sessions?game-type=matatu&action=create-game`, {
            headers: {'Content-Type': 'application/json'},
            method: 'POST',
            body: JSON.stringify({
                mode: 'computer',
                userType: 'guest',
                guestId: guestId,
                opponents
            })
        });
    
        if (!res.ok) {
            console.error(res);
            return {ok: false, reason: await res.text()}
        }
        const gameSession = await res.text();  
        return {ok: true, gameId: gameSession}
    },

    async getBotsData() {
        const res = await fetch(`${API_BASE}/api/bots`);
        if (!res.ok) {
            console.error(res);
            return 'failed';
        }
        const data = res.json();
        return data;
    }
}