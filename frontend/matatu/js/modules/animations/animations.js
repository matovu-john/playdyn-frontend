export const animations = {
   moveSuitMenuToDiscardPile() {
      const suitMenu = document.querySelector('.suit-menu');
      const discardPile = document.querySelector('.discard-pile');
      const topCard = discardPile?.lastElementChild || discardPile;

      if (!suitMenu || !topCard) return;

      const menuRect = suitMenu.getBoundingClientRect();
      const cardRect = topCard.getBoundingClientRect();

      // Align the suit menu's top-right corner with the top card's top-right corner
      const targetLeft = cardRect.right - menuRect.width;
      const targetTop = cardRect.top;

      const x = targetLeft - menuRect.left;
      const y = targetTop - menuRect.top;

      // Return the animation so animQueue waits for it to finish
      return suitMenu.animate(
         [
            { transform: 'translate(0, 0)' },
            { transform: `translate(${x}px, ${y}px)` }
         ],
         {
            duration: 400,
            easing: 'ease-out',
            fill: 'forwards' // Keeps the menu pinned at the top card after arriving
         }
      );
   },

   pause(duration = 1000) {
      return document.body.animate([], { duration });
   }
};
