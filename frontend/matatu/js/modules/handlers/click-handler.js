import { guestId } from "../../../../shared/guest-manager.js";
import {sendMessage} from "../../../../shared/network/websocket.js";
import {gameId} from "../../main.js";
const myId = guestId;
import { scanner } from "./scanner.js";

export const clicks = {
    play(card) {
        if (card) {
           bindListener(card); 
        } else {
            const myCards = document.querySelectorAll(`#${myId} .card`);
            myCards.forEach((card) => {
              bindListener(card);  
            });       
        }

         function bindListener(card) {
            card.addEventListener('click', () => {
                // Prevent double-sending while waiting for the server to reply
                if (scanner.isScanning()) return;

                // Start the laser scan immediately at 0ms
                scanner.start(card);

                sendMessage({
                    path: '/api/game-sessions',
                    gameType: 'matatu',
                    gameId: gameId,
                    actionData: {
                        action: 'play-card',
                        playerId: guestId,
                        cardId: card.id
                    }
                });
            });
        }
    },

    draw() {
        const cards = document.querySelectorAll('.drawable-card');
        cards.forEach((card) => {
            card.addEventListener('click', ()=> {
                sendMessage({
                    path: '/api/game-sessions',
                    gameType: 'matatu',
                    gameId: gameId,
                    actionData: {
                        action: 'draw-card',
                        playerId: guestId,
                    
                    }
                });
            });
        });
    },

    suit() {
        const suits = document.querySelectorAll('.suit-menu .suit');
        suits.forEach((suit) => {
          suit.addEventListener('click', () => {
             const selectedSuit = suit.classList[1];
             for (let suit of suits) {
                if (!suit.classList.contains(selectedSuit)) {
                   suit.remove();
                }
             }
             
             sendMessage({
               path: '/api/game-sessions',
               gameType: 'matatu',
               gameId: gameId,
                  actionData: {
                   action: 'change-suit',
                   playerId: guestId,
                   newSuit: suit.textContent
                  }
             });
          });
       });
    },

    replay() {
      document.getElementById('replay-btn').addEventListener('click', ()=> {
         sendMessage({
           path: '/api/game-sessions/replay',
           gameType: 'matatu',
           gameId: gameId,
            playerId: guestId,
         });
      });
    },
}