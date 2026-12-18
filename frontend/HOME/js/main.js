import {API_BASE} from "../../shared/config/config.js";
// import {createGameSession} from "../../shared/network/create-matatu-game-session.js";
import {network} from "../../shared/network/network.js";
import {modals} from "./modules/builders/modal-builders.js";
import {build} from "./modules/builders/build.js";
import {click} from "./modules/click.js";
import {sendMessage} from "../../shared/network/websocket.js";
import {onMessage} from "../../shared/network/websocket.js";
import {guestId} from "../../shared/guest-manager.js";

const bots = await network.getBotsData();
console.log('Bots', bots)
build.botMenu(bots);
click.playBot();

function onMessageHandler(message) {
    onMessage((message) => {
        console.log('server said', message);
    });
}
onMessageHandler();

const appWrapper = document.querySelector('.app-wrapper');

const matatuLink = document.querySelector('.matatu-link');
matatuLink.addEventListener('click', async (event) => {
    event.preventDefault();
    const url = new URL(matatuLink.href);
    let path = url.pathname;
    console.log(path);
    
    const game = await network.reqGameCreation();
    if (!game.ok) {
        alert(game.reason);
        return;
    }
    url.searchParams.set('id' ,game.gameId);
    window.location.href = url;
    
    //window.location.href = `${link.href}?action=create`;
});

// const bots = [
//     {name: 'Dyn Rookie', id: 'dynRookie', type: 'computer', avatar: 'HOME/images/IMG-20251217-WA0001.jpg'},
//     {name: 'Dyn Pro', id: 'dynPro', type: 'computer', avatar: 'HOME/images/IMG-20251217-WA0001.jpg'},
//     {name: 'Dyn Master', id: 'dynMaster', type: 'computer', avatar: 'HOME/images/IMG-20251217-WA0001.jpg'},
// ];

// click.playBot();

// const playHuman = document.getElementById('play-human');
// playHuman.addEventListener('click', ()=> {
//     sendMessage({
//         path: '/api/invitations',
//         type: 'invite',
//         userId: guestId,
//         opponentCount: 1
//     });
// });

// sendMessage({hi: 'hello'});


// window.addEventListener('offline', () => {
//     console.warn('connection lost')
// });

window.addEventListener('online', () => {
    console.warn('connection restored')
});



