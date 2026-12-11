import {API_BASE} from "../../shared/config/config.js";
import {createGameSession} from "../../shared/network/create-matatu-game-session.js";
import {modals} from "./modules/builders/modal-builders.js";
import {build} from "./modules/builders/build.js";
import {click} from "./modules/click.js";


const appWrapper = document.querySelector('.app-wrapper');

const matatuLink = document.querySelector('.matatu-link');
matatuLink.addEventListener('click', async (event) => {
    event.preventDefault();
    const url = new URL(matatuLink.href);
    let path = url.pathname;
    console.log(path);
    
    const game = await createGameSession();
    if (!game.ok) {
        alert(game.reason);
        return;
    }
    url.searchParams.set('id' ,game.gameId);
    window.location.href = url;
    
    //window.location.href = `${link.href}?action=create`;
});

const bots = [
    {name: 'Dyn Rookie', id: 'dynRookie', type: 'computer', avatar: 'HOME/images/IMG-20251217-WA0001.jpg'},
    {name: 'Dyn Pro', id: 'dynPro', type: 'computer', avatar: 'HOME/images/IMG-20251217-WA0001.jpg'},
    {name: 'Dyn Master', id: 'dynMaster', type: 'computer', avatar: 'HOME/images/IMG-20251217-WA0001.jpg'},
];

const chooseOpponentTypeBtns = document.querySelectorAll('.choose-opponent-btn');
chooseOpponentTypeBtns.forEach((btn) => {
    btn.addEventListener('click', ()=> {
        const overlay = build.overlay();
        console.log(overlay)
        appWrapper.appendChild(overlay);
        
        const botMenu = build.botMenu(bots);
        overlay.appendChild(botMenu);
        click.playBot();
                
        const closeModalBtn = document.querySelector('.close-modal-btn');
        closeModalBtn.addEventListener('click', ()=> {
            overlay.remove();
        });
    });
});




