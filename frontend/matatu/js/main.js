import { getGameSesstion } from "./modules/network.js";
import { network } from "../../shared/network/network.js";
import { build} from "./modules/builders/ui/build.js";
import { renderCutterCard, renderDrawableCards } from "./modules/handlers/draw-pile-section-handler.js";
import { applyOverlap } from "./modules/handlers/overlapHandler.js";
import { clicks } from "./modules/handlers/click-handler.js";
import { guestId } from "../../shared/guest-manager.js";
import {onMessageHandler} from "./modules/handlers/on-message-handler.js";
import {updateGamePanel} from "./modules/handlers/on-message-handler.js";
import {helpers} from "./modules/helpers.js";


let url = new URL(window.location.href);
export let gameId = url.searchParams.get('id');

if (!gameId) {
    gameId = await network.reqGameCreation();
}

const game = await getGameSesstion(gameId);
console.log(game);
if (!game) {
    gameId = await network.reqGameCreation();
    
    url = new URL(window.location.href);
    url.searchParams.set('id' ,gameId.gameId);
    window.location.href = url;
    
} else {
    prepareGame();
    const loader = document.querySelector('.loader-wrapper');
    const loadindText = document.querySelector('.loading-text');
    loadindText.textContent = 'Loaded';
    loadindText.style.color = 'green';

    loader.style.opacity = '0';

    setTimeout(function() {
        loader.style.display = 'none';
    }, 2100);

    const discardPileArea = document.querySelector('.discard-pile-area');
    const discardPile = build.discardPile();
    discardPileArea.appendChild(discardPile);
    game.discardPile.forEach((c) => {
        const card = build.cardFront(c);
        const angle = `${Math.floor(Math.random() * 101) - 50}`;
        
        card.style.transform = `rotate(${angle}deg)`;
        discardPile.appendChild(card)
    });
    
    clicks.play();
    clicks.draw();
    clicks.pass();

    onMessageHandler(game);
}

function prepareGame() {
    const playerCount = game.players.length;
    const gameContainer = document.querySelector('.game-container');

    if (playerCount === 2) {
        const container = build.table2();
        gameContainer.appendChild(container);

        const hands = document.querySelectorAll('.hand');
        const myHandId = game.players.find(player => player.id === guestId).id;
        
        for (let i = 0; i < hands.length; i++) {
            if (hands[i].classList.contains('human-hand')) {
                hands[i].id = myHandId;
            } else {
                hands[i].id = game.players[1].id;
            }
        }

        hands.forEach((hand) => {
            const player = game.players.find(player => player.id === hand.id);            
            const observer = new MutationObserver((mutations) => {
                applyOverlap(hand.id);
            });
            
            observer.observe(hand, {
                childList: true
            });

            let card;
            
            player.hand.forEach( (cardData) => {
                if (player.id !== myHandId) {
                    card = build.cardBack(cardData.id)
                }
                else{
                    card = build.cardFront(cardData);
                }
               // console.log('card is', card) 
               // card = build.cardFront(cardData);
                hand.appendChild(card);
            }
            );
        });

        const observer = new MutationObserver((mutations) => {
            mutations.forEach((mutation) => {
                mutation.addedNodes.forEach((card) => {
                    clicks.play(card);
                });
            });
        });

        const myHand = document.getElementById(myHandId);
        observer.observe(myHand, {childList: true});

        renderCutterCard(game.cutter);
        renderDrawableCards(game.drawPile);
       // console.log('discardPile is', game.discardPile)

        const controllerSection = document.querySelector('.controller-section');
        const controller = build.gamePanel(game.players);
        controllerSection.appendChild(controller);
        updateGamePanel(game.currentPlayerId, game.players);
        const actionBar = build.actionBar();
        const appWrapper = document.querySelector('.app-wrapper');
        appWrapper.appendChild(actionBar);
        helpers.positionActionBar();
    }
}


window.addEventListener('resize', () => {
    const hands = document.querySelectorAll('.hand');
    hands.forEach(hand => applyOverlap(hand.id));
});

