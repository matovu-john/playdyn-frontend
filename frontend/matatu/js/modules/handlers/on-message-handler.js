import { onMessage } from "../../../../shared/network/websocket.js";
import { moveCardToDiscardPile, createAnimationQueue } from "../animations/move-card-to-dicard-pile.js";
import { moveCardToHand } from "../animations/move-card-to-hand.js";
import { animations } from "../animations/animations.js";
import { build } from "../builders/ui/build.js";
import { guestId } from "../../../../shared/guest-manager.js";
import { clicks } from "./click-handler.js";
import { scanner } from "./scanner.js"; // Adjust path if needed

const animQueue = createAnimationQueue();

export function onMessageHandler(game) {
   onMessage((message) => {
      console.log(message);

      // 1. Rejected move from server: stop laser, show red X, and display message.reason
      if (message.ok === false) {
         scanner.reject(message.reason);
         return;
      }

      // 2. Approved move from you: stop laser and show green tick
      if (message.action === 'play-card' && message.playerId === guestId) {
         scanner.approve();
      }

      // 3. Play card animation
      if (message.action === 'play-card') {
         animQueue.add(() => {
            document.querySelector('.suit-menu')?.remove();

            if (message.playerId !== guestId) {
               const cardBack = document.getElementById(message.card.id);
               if (cardBack) {
                  const cardFace = build.cardFront(message.card);
                  cardBack.replaceWith(cardFace);
               }
            }

            return moveCardToDiscardPile(message.card.id);
         });
      }

      // 4. Draw card animation
      else if (message.action === 'draw-card') {
         const hand = document.getElementById(message.playerId);

         for (let card of message.cards) {
            animQueue.add(() => {
               if (message.playerId === guestId) {
                  const cardBack = document.getElementById(card.id);
                  if (cardBack) {
                     const cardFace = build.cardFront(card);
                     cardBack.replaceWith(cardFace);
                  }
               }

               return moveCardToHand(card.id, hand.id);
            });
         }
      }

      // 5. Suit approved: remove other suits and slide chosen suit badge to top card
      else if (message.action === 'approve-suit') {
         animQueue.add(() => {
            const suits = document.querySelectorAll('.suit-menu .suit');
            for (let suit of suits) {
               if (suit.textContent !== message.selectedSuit) {
                  suit.remove();
               }
            }

            return animations.moveSuitMenuToDiscardPile();
         });
      }

      // 6. Replay game
      else if (message.action === 'replay') {
         location.reload();
      }

      // 7. Ace played: open suit menu after card lands & update status text
      if (message.action2 === 'change-suit') {
         animQueue.add(() => {
            renderSuitMenu(message.playerId);
            clicks.suit();

            const statusText = document.querySelector('.game-panel__status-text');
            if (statusText) {
               const opponent = game.players.find(p => p.id !== guestId);
               statusText.textContent = message.playerId === guestId
                  ? 'Choose a suit'
                  : `${opponent?.name || 'Opponent'} is choosing a suit...`;
            }
         });
      }

      // 8. Update turn indicator, active player glow, and live card counts
      else if (message.nextPlayerId && !message.gameOver) {
         animQueue.add(() => {
            updateGamePanel(message.nextPlayerId, game.players);
         });
      }

      // 9. Game over: update counts to 0, flip opponent cards, pause 1s, then show modal
      if (message.gameOver) {
         animQueue.add(() => {
            updateGamePanel(null, game.players);

            const playersList = message.players || game.players;
            for (let player of playersList) {
               if (player.id === guestId) continue;

               for (let card of player.hand) {
                  const cardBack = document.getElementById(card.id);
                  if (cardBack) {
                     const cardFace = build.cardFront(card);
                     cardBack.replaceWith(cardFace);
                  }
               }
            }
         });

         animQueue.add(() => animations.pause(1000));

         animQueue.add(() => {
            const appWrapper = document.querySelector('.app-wrapper');
            const overlay = build.overlay();
            appWrapper.appendChild(overlay);

            const playersList = message.players || game.players;
            const isUserWinner = message.winnerId === guestId;
            const winner = playersList.find(p => p.id === message.winnerId);
            const winnerName = winner?.name || 'Opponent';

            const result = {
               outcome: isUserWinner ? 'won' : 'lost',
               title: isUserWinner ? 'You won' : `${winnerName} won`,
               message: formatWinReason(message.winReason, winnerName, isUserWinner)
            };

            const gameOverModal = build.gameOver(result);
            overlay.appendChild(gameOverModal);
            clicks.replay();
         });
      }
   });
}

export function updateGamePanel(nextPlayerId, players) {
   const statusText = document.querySelector('.game-panel__status-text');
   const selfPlayer = document.querySelector('.game-panel__player--self');
   const opponentPlayer = document.querySelector('.game-panel__player--opponent');

   const myHand = document.getElementById(guestId);
   const opponent = players.find(p => p.id !== guestId);
   const opponentHand = opponent ? document.getElementById(opponent.id) : null;

   if (myHand && selfPlayer) {
      const count = myHand.children.length;
      selfPlayer.querySelector('.game-panel__card-count').textContent =
         `${count} ${count === 1 ? 'card' : 'cards'}`;
   }

   if (opponentHand && opponentPlayer) {
      const count = opponentHand.children.length;
      opponentPlayer.querySelector('.game-panel__card-count').textContent =
         `${count} ${count === 1 ? 'card' : 'cards'}`;
   }

   if (!statusText || !nextPlayerId) return;

   if (nextPlayerId === guestId) {
      statusText.textContent = 'Your turn';
      selfPlayer?.classList.add('game-panel__player--active');
      opponentPlayer?.classList.remove('game-panel__player--active');
   } else {
      const opponentName = opponent?.name || 'Opponent';
      statusText.textContent = `${opponentName}'s turn`;
      opponentPlayer?.classList.add('game-panel__player--active');
      selfPlayer?.classList.remove('game-panel__player--active');
   }
}

function formatWinReason(winReason, winnerName, isUserWinner) {
   const subject = isUserWinner ? 'You' : winnerName;

   const reasons = {
      'emptied': `${subject} emptied ${isUserWinner ? 'your' : 'their'} hand first`,
      'cutter': `${subject} cut the game with fewer points`,
      'lowest-points': `${subject} had the lowest points`
   };

   return reasons[winReason] || `${subject} won the round`;
}

function renderSuitMenu(playerId) {
   document.querySelector('.suit-menu')?.remove();

   const hand = document.getElementById(playerId);
   const suitMenu = build.suits();
   document.body.appendChild(suitMenu);

   const handRect = hand.getBoundingClientRect();
   const menuRect = suitMenu.getBoundingClientRect();
   const isTopHand = handRect.top < window.innerHeight / 2;
   const gap = 4;

   if (isTopHand) {
      suitMenu.style.top = `${handRect.bottom + gap}px`;
   } else {
      suitMenu.style.top = `${handRect.top - menuRect.height - gap}px`;
   }

   suitMenu.style.left = `${handRect.left}px`;
}


/*import {onMessage} from "../../../../shared/network/websocket.js";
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
      animQueue.add(() => {
         document.querySelector('.suit-menu')?.remove();
   
         if (message.playerId !== guestId) {
            const cardBack = document.getElementById(message.card.id);
            if (cardBack) {
               const cardFace = build.cardFront(message.card);
               cardBack.replaceWith(cardFace);
            }
         }
   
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
      animQueue.add(() => {
         renderSuitMenu(message.playerId);
         clicks.suit();
      });
   }
      
   if (message.gameOver) {
      // Step 1: Reveal all remaining opponent cards right after the final card lands
      animQueue.add(() => {
         if (message.players) {
            for (let player of message.players) {
               if (player.id === guestId) continue;
   
               for (let card of player.hand) {
                  const cardBack = document.getElementById(card.id);
                  if (cardBack) {
                     const cardFace = build.cardFront(card);
                     cardBack.replaceWith(cardFace);
                  }
               }
            }
         }
      });
   
      // Step 2: Pause 1 second so players can view the revealed hands
      animQueue.add(() => animations.pause(1000));
   
      // Step 3: Build and show the game-over modal
      animQueue.add(() => {
         const appWrapper = document.querySelector('.app-wrapper');
         const overlay = build.overlay();
         appWrapper.appendChild(overlay);
   
         const isUserWinner = message.winnerId === guestId;
         const winner = message.players?.find(p => p.id === message.winnerId);
         const winnerName = winner?.name || 'Opponent';
   
         const result = {
            outcome: isUserWinner ? 'won' : 'lost',
            title: isUserWinner ? 'You won' : `${winnerName} won`,
            message: formatWinReason(message.winReason, winnerName, isUserWinner)
         };
   
         const gameOverModal = build.gameOver(result);
         overlay.appendChild(gameOverModal);
         clicks.replay();
      });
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

function formatWinReason(winReason, winnerName, isUserWinner) {
   const subject = isUserWinner ? 'You' : winnerName;

   const reasons = {
      'emptied': `${subject} emptied ${isUserWinner ? 'your' : 'their'} hand first`,
      'cutter': `${subject} cut the game with fewer points`,
      'lowest-points': `${subject} had the lowest points`
   };

   // Fallback in case a new reason code isn't mapped yet
   return reasons[winReason] || `${subject} won the round`;
}
*/



                 