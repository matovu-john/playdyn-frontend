import { guestId } from "../../../../shared/guest-manager.js";
import { actionBar } from "./action-bar-handler.js";

export function updateGamePanel(nextPlayerId, players = [], canPass = false) {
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

   if (!nextPlayerId) return;

   if (nextPlayerId === guestId) {
      if (canPass) {
         actionBar.showPass('Play a card or pass');
      } else {
         actionBar.showPick('Your turn');
      }
      selfPlayer?.classList.add('game-panel__player--active');
      opponentPlayer?.classList.remove('game-panel__player--active');
   } else {
      const opponentName = opponent?.name || 'Opponent';
      actionBar.setText(`${opponentName}'s turn`);
      actionBar.hideButtons();
      opponentPlayer?.classList.add('game-panel__player--active');
      selfPlayer?.classList.remove('game-panel__player--active');
   }
}
