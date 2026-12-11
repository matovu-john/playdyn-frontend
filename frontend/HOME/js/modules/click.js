import {createGameSession} from "../../../shared/network/create-matatu-game-session.js";


export const click = {
    playBot() {
        const btns = document.querySelectorAll('.bot-menu .play-btn');
        btns.forEach((btn) => {
            btn.addEventListener('click', async () =>  {
                const res = await createGameSession(btn.id);
                if(!res.ok) {
                    alert('something went wrong');
                    return;
                }
                const url = `${window.location.origin}/matatu/index.html?id=${res.gameId}`;
                window.location.href = url;
            });
        });
        
    }
}