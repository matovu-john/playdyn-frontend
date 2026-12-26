import { guestId } from "../../../../shared/guest-manager.js";
import { actionBar } from "./action-bar-handler.js";

export function updateGamePanel(nextPlayerId, players = [], canPass = false, totalRounds = null) {
   const selfPlayer = document.querySelector('.game-panel__player--self');
   const opponentPlayer = document.querySelector('.game-panel__player--opponent');
   const roundCountEl = document.querySelector('.game-panel__round-count');

   const me = players.find(p => p.id === guestId);
   const opponent = players.find(p => p.id !== guestId);

   const myHand = document.getElementById(guestId);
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

   if (me && selfPlayer && typeof me.wins === 'number') {
      const myWinEl = selfPlayer.querySelector('.game-panel__win-count');
      if (myWinEl) {
         myWinEl.textContent = `${me.wins} ${me.wins === 1 ? 'win' : 'wins'}`;
      }
   }

   if (opponent && opponentPlayer && typeof opponent.wins === 'number') {
      const oppWinEl = opponentPlayer.querySelector('.game-panel__win-count');
      if (oppWinEl) {
         oppWinEl.textContent = `${opponent.wins} ${opponent.wins === 1 ? 'win' : 'wins'}`;
      }
   }

   if (roundCountEl && typeof totalRounds === 'number') {
      roundCountEl.textContent = `Rounds: ${totalRounds}`;
   }

   if (!nextPlayerId) {
      selfPlayer?.classList.remove('game-panel__player--active');
      opponentPlayer?.classList.remove('game-panel__player--active');
      return;
   }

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
