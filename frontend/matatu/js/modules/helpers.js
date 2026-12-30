import { build } from "./builders/ui/build.js";
import { guestId } from "../../../shared/guest-manager.js";

export const helpers = {
      positionActionBar(gap = -2) {
      const wrapper = document.querySelector('.app-wrapper');
      const actionBar = document.querySelector('.action-bar');
      const hand = document.querySelector('.human-hand');

      if (!wrapper || !actionBar || !hand) return;

      const updatePosition = () => {
         if (!document.body.contains(actionBar) || !document.body.contains(hand)) return;

         const wrapperRect = wrapper.getBoundingClientRect();
         const handRect = hand.getBoundingClientRect();
         const barHeight = actionBar.offsetHeight;

         const centerX = (handRect.left - wrapperRect.left) + (handRect.width / 2);
         const topY = (handRect.top - wrapperRect.top) - barHeight - gap;

         actionBar.style.left = `${centerX}px`;
         actionBar.style.top = `${topY}px`;
      };

      // Run immediately and after layout settles
      updatePosition();
      requestAnimationFrame(updatePosition);

      // Automatically re-position whenever the board or mobile keyboard resizes
      if (!actionBar.dataset.observerBound) {
         actionBar.dataset.observerBound = 'true';

         const observer = new ResizeObserver(updatePosition);
         observer.observe(wrapper);
         observer.observe(hand);
         observer.observe(actionBar);

         if (window.visualViewport) {
            window.visualViewport.addEventListener('resize', updatePosition);
         }
      }
   },




      positionCardScanner(gap = 12) {
      const wrapper = document.querySelector('.app-wrapper');
      const scanner = document.querySelector('.card-scanner');
      const drawPile = document.querySelector('.draw-pile-section .drawable-card')
         || document.querySelector('.draw-pile-section');

      if (!wrapper || !scanner || !drawPile) return;

      const updatePosition = () => {
         if (!document.body.contains(scanner) || !document.body.contains(drawPile)) return;

         const wrapperRect = wrapper.getBoundingClientRect();
         const drawRect = drawPile.getBoundingClientRect();

         const centerX = (drawRect.left - wrapperRect.left) + (drawRect.width / 2);
         const topY = (drawRect.bottom - wrapperRect.top) + gap;

         scanner.style.position = 'absolute';
         scanner.style.left = `${centerX}px`;
         scanner.style.top = `${topY}px`;
         scanner.style.transform = 'translateX(-50%)';
      };

      updatePosition();
      requestAnimationFrame(updatePosition);

      if (!scanner.dataset.observerBound) {
         scanner.dataset.observerBound = 'true';

         const observer = new ResizeObserver(updatePosition);
         observer.observe(wrapper);
         observer.observe(drawPile);

         if (window.visualViewport) {
            window.visualViewport.addEventListener('resize', updatePosition);
         }
      }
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
