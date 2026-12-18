import {network} from "../../../shared/network/network.js";

export const click = {
    playBot() {
        const btns = document.querySelectorAll('.bots-menu .play-btn');
        btns.forEach((btn) => {
            btn.addEventListener('click', async () =>  {
                const res = await network.reqGameCreation(btn.id);
                if(!res.ok) {
                    alert('something went wrong');
                    return;
                }
                const url = `${window.location.origin}/matatu/index.html?id=${res.gameId}`;
                window.location.href = url;
            });
        });  
    },

    playHuman() {
        
    }
}