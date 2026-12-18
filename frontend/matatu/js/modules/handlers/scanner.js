export const scanner = {
   isScanning() {
      const el = document.querySelector('.card-scanner');
      return el ? el.classList.contains('card-scanner--scanning') : false;
   },

   start(cardEl) {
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
   },

   approve() {
      const el = document.querySelector('.card-scanner');
      const reasonEl = document.querySelector('.game-panel__scanner-reason');
      if (!el || !el.classList.contains('card-scanner--scanning')) return;

      if (reasonEl) reasonEl.textContent = '';

      // Stop laser and keep the card + green tick visible until the next card is clicked
      el.classList.remove('card-scanner--scanning', 'card-scanner--invalid');
      el.classList.add('card-scanner--valid');
   },

   reject(reason = 'Invalid move') {
      const el = document.querySelector('.card-scanner');
      const reasonEl = document.querySelector('.game-panel__scanner-reason');
      if (!el) return;

      if (reasonEl) reasonEl.textContent = reason;

      // Stop laser and keep the card + red X + reason visible until the next card is clicked
      el.classList.remove('card-scanner--scanning', 'card-scanner--valid');
      el.classList.add('card-scanner--invalid');
   },

   reset() {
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
