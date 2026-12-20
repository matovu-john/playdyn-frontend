let currentPrompt = '';
let errorTimer = null;

export const actionBar = {
   getElements() {
      return {
         text: document.querySelector('.action-bar__text'),
         pickBtn: document.querySelector('.action-bar__btn--pick'),
         passBtn: document.querySelector('.action-bar__btn--pass')
      };
   },

   setText(message = '') {
      const { text } = this.getElements();
      if (!text) return;

      clearTimeout(errorTimer);
      currentPrompt = message;
      text.textContent = message;
      text.classList.remove('action-bar__text--error');
   },

   showError(message, duration = 2500) {
      const { text } = this.getElements();
      if (!text) return;

      clearTimeout(errorTimer);
      text.textContent = message;
      text.classList.add('action-bar__text--error');

      errorTimer = setTimeout(() => {
         text.textContent = currentPrompt;
         text.classList.remove('action-bar__text--error');
      }, duration);
   },

   showPick(promptText = '') {
      const { pickBtn, passBtn } = this.getElements();
      if (promptText) this.setText(promptText);
      pickBtn?.classList.remove('action-bar__btn--hidden');
      passBtn?.classList.add('action-bar__btn--hidden');
   },

   showPass(promptText = '') {
      const { pickBtn, passBtn } = this.getElements();
      if (promptText) this.setText(promptText);
      passBtn?.classList.remove('action-bar__btn--hidden');
      pickBtn?.classList.add('action-bar__btn--hidden');
   },

   hideButtons() {
      const { pickBtn, passBtn } = this.getElements();
      pickBtn?.classList.add('action-bar__btn--hidden');
      passBtn?.classList.add('action-bar__btn--hidden');
   }
};
