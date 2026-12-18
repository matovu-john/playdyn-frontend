import {onMessage} from "../../../../shared/network/websocket.js";
import {moveCardToDiscardPile, createAnimationQueue} from "../animations/move-card-to-dicard-pile.js";
import {moveCardToHand} from "../animations/move-card-to-hand.js";
import {animations} from "../animations/animations.js";
import { build } from "../builders/ui/build.js";
import { guestId } from "../../../../shared/guest-manager.js";
import {sendMessage} from "../../../../shared/network/websocket.js";
import {gameId} from "../../main.js";
import {clicks} from "./click-handler.js";
const animQueue = createAnimationQueue();
const requestedSuit = null;

export function onMessageHandler() {
   onMessage((message) => {
    console.log(message);

     if (message.action === 'play-card') {
        document.querySelectorAll('.suit-menu').forEach(menu => menu.remove());
         animQueue.add(() => {
            
            // 1. This code won't run until all previous animations finish!
            if (message.card.id !== guestId) { 
               const cardBack = document.getElementById(message.card.id);
               if (cardBack) {
                  const cardFace = build.cardFront(message.card);
                  cardBack.replaceWith(cardFace);
               }
            }
      
            // 2. Immediately animate the newly replaced card and return the animation to the queue
            return moveCardToDiscardPile(message.card.id);
         });
}
 
     else if (message.action === 'draw-card') {
         const hand = document.getElementById(message.playerId);
      
         for (let card of message.cards) {
            animQueue.add(() => {
               // Only flip the card face-up right when it's this card's turn to animate
               if (message.playerId === guestId) {
                  const cardBack = document.getElementById(card.id);
                  if (cardBack) {
                     const cardFace = build.cardFront(card);
                     cardBack.replaceWith(cardFace);
                  }
               }
      
               // Start flying the card to the hand and return the animation to the queue
               return moveCardToHand(card.id, hand.id);
            });
         }
}


     else if (message.action === 'approve-suit') {
   animQueue.add(() => {
      const suits = document.querySelectorAll('.suit-menu .suit');
      for (let suit of suits) {
         if (suit.textContent !== message.selectedSuit) {
            suit.remove();
         }
      }

      // Animate the remaining single-item menu to the discard pile and return the animation
      return animations.moveSuitMenuToDiscardPile();
   });
}

      else if (message.action === 'replay') {
           location.reload();
        }

    if (message.action2 === 'change-suit') {
         renderSuitMenu(message.playerId);
         clicks.suit();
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

   // Measure both elements AFTER appending suitMenu so its width/height aren't 0
   const handRect = hand.getBoundingClientRect();
   const menuRect = suitMenu.getBoundingClientRect();

   // Check if the hand is in the top half of the screen
   const isTopHand = handRect.top < window.innerHeight / 2;
   const gap = 4; // Small breathing room (in px) between the hand and the menu

   if (isTopHand) {
      // Top player: place at the bottom-left of their hand
      suitMenu.style.top = `${handRect.bottom + gap}px`;
   } else {
      // Bottom player: place above the top-left of their hand
      suitMenu.style.top = `${handRect.top - menuRect.height - gap}px`;
   }

   // Align left edge with the hand's left edge
   suitMenu.style.left = `${handRect.left}px`;
}


                 