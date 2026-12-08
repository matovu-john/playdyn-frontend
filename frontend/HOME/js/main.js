import {API_BASE} from "../../shared/config/config.js";
import {createGameSession} from "../../shared/network/create-matatu-game-session.js";
import {modals} from "./modules/builders/modal-builders.js";

const appWrapper = document.querySelector('.app-wrapper');

 
const matatuLink = document.querySelector('.matatu-link');
   matatuLink.addEventListener('click', async (event) => {
        event.preventDefault();
        const url = new URL(matatuLink.href);
        let path = url.pathname;
        console.log(path);

        if (path.startsWith('/matatu/')) {
            const game = await createGameSession();
            if (!game.ok) {
                alert(game.reason);
                return;
            }
            url.searchParams.set('id' ,game.gameId);
            window.location.href = url;
        }
        //window.location.href = `${link.href}?action=create`;
    }
    );


const chooseOpponentTypeBtns = document.querySelectorAll('.choose-opponent-btn');
chooseOpponentTypeBtns.forEach((btn) => {
    btn.addEventListener('click', ()=> {
        const modalWrapper = modals.buildModalWrapper();
        appWrapper.appendChild(modalWrapper);
        
        const chooseComputerPlayerModal = modals.buildChooseComputerPlayerModal();
        modalWrapper.appendChild(chooseComputerPlayerModal);
        console.log(modalWrapper);
                
        const closeModalBtn = document.querySelector('.close-modal-btn');
        closeModalBtn.addEventListener('click', ()=> {
            modalWrapper.remove();
        });
    });
});




