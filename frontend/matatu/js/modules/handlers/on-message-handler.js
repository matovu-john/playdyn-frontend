import { onMessage } from "../../../../shared/network/websocket.js";
import { moveCardToDiscardPile, createAnimationQueue } from "../animations/move-card-to-dicard-pile.js";
import { moveCardToHand } from "../animations/move-card-to-hand.js";
import { animations } from "../animations/animations.js";
import { build } from "../builders/ui/build.js";
import { guestId } from "../../../../shared/guest-manager.js";
import { clicks } from "./click-handler.js";
import { scanner } from "./scanner.js";
import { actionBar } from "./action-bar-handler.js";
import { updateGamePanel } from "./game-panel-handler.js";
import { renderDrawableCards } from "./draw-pile-section-handler.js";
import { renderGame } from "../../main.js";
import { helpers } from "../helpers.js";
import { sounds } from "./sound.js";

const animQueue = createAnimationQueue();
let currentGame = null;

export function setCurrentGame(game) {
   currentGame = game;
}

function clearOldDiscardCards() {
   const discardPile = document.querySelector('.discard-pile');
   if (!discardPile) return;

   // Keep only the last child (the current topCard) and remove recycled cards beneath it
   while (discardPile.children.length > 1) {
      discardPile.firstElementChild.remove();
   }
}

export function onMessageHandler() {
   onMessage((message) => {
      // Ignore messages meant for other games or platform features
      if (message.gameType && message.gameType !== 'matatu') return;

      console.log(message);

      // 0. Game created or replayed over WebSocket: render board without refreshing
      if (message.action === 'game-created' || message.action === 'replay') {
         if (message.ok === false) {
            sounds.error();
            console.error('Failed to start/replay game:', message.reason);
            return;
         }
         currentGame = message.game;
         renderGame(message.game);
         return;
      }

      // 1. Rejected move from server: play error sound, stop laser, show red X, and show error in actionBar
      if (message.ok === false) {
         sounds.error();
         scanner.reject(message.reason);
         actionBar.showError(message.reason);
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
            actionBar.hideButtons();

            if (message.playerId !== guestId) {
               const cardBack = document.getElementById(message.card.id);
               if (cardBack) {
                  const cardFace = build.cardFront(message.card);
                  cardBack.replaceWith(cardFace);
               }
            }

            const rank = String(message.card?.rank);
            const isCutWin = message.gameOver && rank === '7';

            if (isCutWin) {
               sounds.cut();
            } else if (rank === '2') {
               sounds.pick2();
            } else {
               sounds.playCard();
            }

            return moveCardToDiscardPile(message.card.id);
         });
      }

      // 4. Draw card animation + reshuffle handling
      else if (message.action === 'draw-card') {
         const hand = document.getElementById(message.playerId);

         message.cards.forEach((card, index) => {
            animQueue.add(() => {
               actionBar.hideButtons();

               // Mid-draw reshuffle (e.g., 1 card left on a Pick 2): rebuild deck before animating card 2
               if (message.reshuffled && !document.getElementById(card.id)) {
                  clearOldDiscardCards();
                  const remainingToAnimate = message.cards.slice(index);
                  renderDrawableCards([...message.drawPile, ...remainingToAnimate]);
               }

               if (message.playerId === guestId) {
                  const cardBack = document.getElementById(card.id);
                  if (cardBack) {
                     const cardFace = build.cardFront(card);
                     cardBack.replaceWith(cardFace);
                  }
               }

               sounds.drawCard();
               return moveCardToHand(card.id, hand.id);
            });
         });

         // Sync final reshuffled draw pile and clean up discard pile once drawn cards land
         if (message.reshuffled) {
            animQueue.add(() => {
               clearOldDiscardCards();
               renderDrawableCards(message.drawPile);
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

            sounds.moveSuit();
            return animations.moveSuitMenuToDiscardPile();
         });
      }

      // 6. Ace played: open suit menu after card lands & lock clicks to the Ace player
      if (message.action2 === 'change-suit') {
         animQueue.add(() => {
            helpers.renderSuitMenu(message.playerId);
            clicks.suit(message.playerId);
            actionBar.hideButtons();
            actionBar.setText('');
         });
      }

      // 7. Update turn indicator, active player glow, and live card counts
      else if (message.nextPlayerId && !message.gameOver) {
         animQueue.add(() => {
            updateGamePanel(message.nextPlayerId, currentGame?.players || [], message.canPass);
         });
      }

      // 8. Game over: update wins & rounds immediately, flip opponent cards, pause 1s, then show modal
      if (message.gameOver) {
         if (currentGame) {
            if (message.players) currentGame.players = message.players;
            if (typeof message.totalRounds === 'number') currentGame.totalRounds = message.totalRounds;
         }

         animQueue.add(() => {
            const playersList = message.players || currentGame?.players || [];
            updateGamePanel(null, playersList, false, message.totalRounds);
            actionBar.hideButtons();
            actionBar.setText('');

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

            const playersList = message.players || currentGame?.players || [];
            const isDraw = message.winnerId === null;
            const isUserWinner = message.winnerId === guestId;
            const winner = playersList.find(p => p.id === message.winnerId);
            const winnerName = winner?.name || 'Opponent';
            const reasonKey = message.winReason || message.reason;

            const result = {
               outcome: isDraw ? 'draw' : (isUserWinner ? 'won' : 'lost'),
               title: isDraw ? 'Draw' : (isUserWinner ? 'You won' : 'You lost'),
               message: helpers.formatWinReason(reasonKey, winnerName, isUserWinner)
            };

            sounds.gameOver(result.outcome);

            const gameOverModal = build.gameOver(result);
            overlay.appendChild(gameOverModal);
            clicks.replay();
         });
      }
   });
}
