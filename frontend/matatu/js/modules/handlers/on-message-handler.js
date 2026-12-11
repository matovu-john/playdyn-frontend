import {onMessage} from "../../../../shared/network/websocket.js";
import {moveCardToDiscardPile} from "../animations/move-card-to-dicard-pile.js";
import {moveCardToHand} from "../animations/move-card-to-hand.js";
import { build } from "../builders/ui/build.js";
import { guestId } from "../../../../shared/guest-manager.js";
import {sendMessage} from "../../../../shared/network/websocket.js";
import {gameId} from "../../main.js";
import {clicks} from "./click-handler.js";


export function onMessageHandler() {
   onMessage((message) => {
    console.log(message);

      if (message.action2 === 'change-suit') {
         renderSuitMenu(message.playerId);
         clicks.suit();
      }

     if (message.action === 'play-card') {
        if (message.card.id !== 'guestId') {
           const cardBack = document.getElementById(message.card.id);
           const cardFace = build.cardFront(message.card);
           cardBack.replaceWith(cardFace);
        }
        moveCardToDiscardPile(message.card.id);
     } 
     else if (message.action === 'draw-card') {
        const hand = document.getElementById(message.playerId);
        let delay = 0;
        if (message.playerId !== guestId) {
           for (let card of message.cards) {
           setTimeout(() => {
              moveCardToHand(card.id, hand.id)
           }, delay);
           delay += 300;
        }
           return;
        }
        for (let card of message.cards) {
           setTimeout(() => {
              const cardBack = document.getElementById(card.id);
              const cardFace = build.cardFront(card);
              cardBack.replaceWith(cardFace);
              moveCardToHand(card.id, hand.id)
           }, delay);
           delay += 300;
        }
        
     }
     else if (message.action === 'approve-suit') {
        const suitMenu = document.querySelector('.suit-menu');
        const suits = document.querySelectorAll('.suit-menu .suit');
        for (let suit of suits) {
           if (suit.textContent !== message.selectedSuit) {
              suit.remove();
           }
        }
     }
      else if (message.action === 'replay') {
           location.reload();
        }

   if (message.gameOver) {
      const appWrapper = document.querySelector('.app-wrapper');
      const overlay = build.overlay();
      appWrapper.appendChild(overlay);
      const result = {
         outcome: null,
         title: null,
         message: null
      }
      if (message.winnerId === guestId) {
         result.outcome = 'won';
         result.title = 'You won';
         result.message = 'You emptied your hand first';
      } else {
         result.outcome = 'lost';
         result.title = 'You lost';
         result.message = 'Rookie emptied their hand first';
      }

      const gameOverModal = build.gameOver(result);
      overlay.appendChild(gameOverModal);
      clicks.replay();
   }
  });


}

function renderSuitMenu(playerId) {
   const hand = document.getElementById(playerId);
   const suitMenu = build.suits();
   document.body.appendChild(suitMenu);

   const suitMenuHeight = suitMenu.getBoundingClientRect().height;
   suitMenu.style.top = `300px`;
  // suitMenu.style.left = `${hand.getBoundingClientRect().left - 10}px`;
}

                 