let resetTimer = null;

export const scanner = {
   isScanning() {
      const el = document.querySelector('.card-scanner');
      return el ? el.classList.contains('card-scanner--scanning') : false;
   },

   start(cardEl) {
      clearTimeout(resetTimer);

      const el = document.querySelector('.card-scanner');
      const slot = document.querySelector('.card-scanner__card-slot');
      const reasonEl = document.querySelector('.game-panel__scanner-reason');
      if (!el || !slot) return;

      // Clear previous card, result badge, and error reason when a new card is clicked
      const preview = cardEl.cloneNode(true);
      preview.removeAttribute('id');
      preview.style.position = 'static';
      preview.style.transform = 'none';
      preview.style.margin = '0';

      slot.innerHTML = '';
      slot.appendChild(preview);

      if (reasonEl) reasonEl.textContent = '';

      el.classList.remove('card-scanner--valid', 'card-scanner--invalid');
      el.classList.add('card-scanner--scanning');

      // Safety fallback in case no server response arrives
      resetTimer = setTimeout(() => {
         this.reset();
      }, 5000);
   },

   approve() {
      clearTimeout(resetTimer);

      const el = document.querySelector('.card-scanner');
      const reasonEl = document.querySelector('.game-panel__scanner-reason');
      if (!el || !el.classList.contains('card-scanner--scanning')) return;

      if (reasonEl) reasonEl.textContent = '';

      el.classList.remove('card-scanner--scanning', 'card-scanner--invalid');
      el.classList.add('card-scanner--valid');

      resetTimer = setTimeout(() => {
         this.reset();
      }, 1500);
   },

   reject(reason = 'Invalid move') {
      clearTimeout(resetTimer);

      const el = document.querySelector('.card-scanner');
      const reasonEl = document.querySelector('.game-panel__scanner-reason');
      if (!el) return;

      if (reasonEl) reasonEl.textContent = reason;

      el.classList.remove('card-scanner--scanning', 'card-scanner--valid');
      el.classList.add('card-scanner--invalid');

      resetTimer = setTimeout(() => {
         this.reset();
      }, 2000);
   },

   reset() {
      clearTimeout(resetTimer);
      resetTimer = null;

      const el = document.querySelector('.card-scanner');
      const slot = document.querySelector('.card-scanner__card-slot');
      const reasonEl = document.querySelector('.game-panel__scanner-reason');

      if (el) {
         el.classList.remove('card-scanner--scanning', 'card-scanner--valid', 'card-scanner--invalid');
      }
      if (slot) slot.innerHTML = '';
      if (reasonEl) reasonEl.textContent = '';
   }
};
