import { build } from "./builders/ui/build.js";
import { guestId } from "../../../shared/guest-manager.js";

export const helpers = {
   positionActionBar() {
      const wrapper = document.querySelector('.app-wrapper');
      const actionBar = document.querySelector('.action-bar');
      const hand = document.querySelector('.human-hand');
      const pile = document.querySelector('.discard-pile-area');

      if (!wrapper || !actionBar || !hand || !pile) return;

      const wrapperRect = wrapper.getBoundingClientRect();
      const handRect = hand.getBoundingClientRect();
      const pileRect = pile.getBoundingClientRect();

      // Horizontal center of .human-hand relative to .app-wrapper
      const centerX = (handRect.left - wrapperRect.left) + (handRect.width / 2);

      // Vertical midpoint between bottom of .discard-pile-area and top of .human-hand
      const midpointY = ((pileRect.bottom + handRect.top) / 2) - wrapperRect.top;

      actionBar.style.left = `${centerX}px`;
      actionBar.style.top = `${midpointY}px`;
   },

   renderSuitMenu(playerId) {
      document.querySelector('.suit-menu')?.remove();

      const hand = document.getElementById(playerId);
      if (!hand) return;

      const suitMenu = build.suits();
      if (playerId !== guestId) {
         suitMenu.classList.add('suit-menu--disabled');
      }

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
   },

renderSelectedSuitBadge(selectedSuit) {
   document.querySelector('.suit-menu')?.remove();

   const discardPile = document.querySelector('.discard-pile');
   const topCard = discardPile?.lastElementChild || discardPile;
   if (!topCard || !selectedSuit) return;

   const suitMenu = build.suits();
   suitMenu.classList.add('suit-menu--disabled');

   suitMenu.querySelectorAll('.suit').forEach((suit) => {
      if (suit.textContent !== selectedSuit) {
         suit.remove();
      }
   });

   document.body.appendChild(suitMenu);

   const menuRect = suitMenu.getBoundingClientRect();
   const cardRect = topCard.getBoundingClientRect();

   suitMenu.style.left = `${cardRect.right - menuRect.width}px`;
   suitMenu.style.top = `${cardRect.top}px`;
},


   formatWinReason(winReason, winnerName, isUserWinner) {
      const subject = isUserWinner ? 'You' : winnerName;

      const reasons = {
         'emptied': `${subject} emptied ${isUserWinner ? 'your' : 'their'} hand first`,
         'cutter': `${subject} cut the game with fewer points`,
         'chopped': `${subject} cut the game with fewer points`,
         'lowest-points': `${subject} had the lowest points`,
         'draw': 'Both players tied on points'
      };

      return reasons[winReason] || `${subject} won the round`;
   }
};
