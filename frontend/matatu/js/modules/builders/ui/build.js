import { guestId } from "../../../../../shared/guest-manager.js";

export const build = {
   cardFront(cardData) {
        const card = document.createElement('div');
        const isRed = cardData.suit === '♥' || cardData.suit === '♦';
        const colorModifier = isRed ? 'card--red' : 'card--black';
        
        card.classList.add('card', colorModifier, 'matatu-card');
        card.id = cardData.id;
        
        card.innerHTML = `
        <div class="card__corner card__corner--top-left">
          <span class="card__rank">${cardData.rank}</span>
          <span class="card__suit">${cardData.suit}</span>
        </div>
        <div class="card__center">
          <span class="card__suit card__suit--large">${cardData.suit}</span>
        </div>
        <div class="card__corner card__corner--bottom-right">
          <span class="card__rank">${cardData.rank}</span>
          <span class="card__suit">${cardData.suit}</span>
        </div>
        `;
        
        return card;
    },

    cardBack(cardId) {
      const card = document.createElement('div');
      card.classList.add('card-back', 'matatu-card');
      card.id = cardId;

      card.innerHTML = `
        <svg class="card-back__art" viewBox="0 0 120 172" xmlns="http://w3.org" aria-hidden="true">
          <defs>
            <pattern id="matatuCrimsonPattern" width="10" height="10" patternUnits="userSpaceOnUse">
              <path d="M5 0 L10 5 L5 10 L0 5 Z" fill="none" stroke="#fca5a5" stroke-opacity="0.4" stroke-width="0.9"/>
            </pattern>
          </defs>
          <rect x="7" y="7" width="106" height="158" rx="6" fill="#b91c1c"/>
          <rect x="11" y="11" width="98" height="150" rx="4" fill="url(#matatuCrimsonPattern)" stroke="#fecaca" stroke-width="1.2"/>
          <circle cx="60" cy="86" r="20" fill="#991b1b" stroke="#ffffff" stroke-width="1.8"/>
          <polygon points="60,72 72,86 60,100 48,86" fill="#ffffff"/>
        </svg>
      `;

      return card;
    },

    suits() {
        const container = document.createElement('div');
        container.classList.add('suit-menu');
        container.innerHTML = `
        <div class='suits-container'>
          <span class='suit hearts'>♥</span>
          <span class='suit spades'>♠</span>
          <span class='suit diamonds'>♦</span>
          <span class='suit clubs'>♣</span>
        </div>
        `;
      return container;
    },

    gameOver(result) {
        const outcomeModifier = result.outcome === 'draw'
            ? 'game-over-modal--draw'
            : (result.outcome === 'won' ? 'game-over-modal--won' : 'game-over-modal--lost');

        const gameOverModal = document.createElement('div');
        gameOverModal.className = `game-over-modal ${outcomeModifier}`;
        gameOverModal.innerHTML = `
            <header class="game-over-modal__header">
                <p class="game-over-modal__eyebrow">Game over</p>
            </header>
            <div class="game-over-modal__body">
               <h2 class="game-over-modal__title">${result.title}</h2>
               <p class="game-over-modal__message">${result.message}</p>
            </div>
            <footer class="game-over-modal__footer">
                <a class="game-over-modal__btn game-over-modal__btn--secondary" href="../index.html">Back to Home</a>
                <button class="game-over-modal__btn game-over-modal__btn--primary" id="replay-btn" type="button">Play Again</button>
            </footer>
        `;
        return gameOverModal;
    },

    overlay() {
        const overlay = document.createElement('div');
        overlay.className = 'overlay';
        return overlay;
    },

    discardPile() {
        const discardPile = document.createElement('div');
        discardPile.classList.add('discard-pile');
    
        return discardPile;
    },

    table2() {
      const container = document.createElement('div');
      container.className = 'two-player-container';
        container.innerHTML = `
            <div class='top'>
              <div class='hand computer-hand'></div>
            </div>
            <div class='left'>
              <div class='draw-pile-section'>
              </div>
            </div>
            <div class='center discard-pile-area'></div>
            <div class='right'>
              <div class='controller-section'></div>
            </div>
            <div class='bottom'>
              <div class='hand human-hand'></div>
            </div>
        `;
      return container;
    },

   cardScanner() {
      const scanner = document.createElement('div');
       scanner.classList.add('card-scanner');
       scanner.innerHTML = `
          <div class="card-scanner__box">
             <div class="card-scanner__corner card-scanner__corner--top-left"></div>
             <div class="card-scanner__corner card-scanner__corner--top-right"></div>
             <div class="card-scanner__corner card-scanner__corner--bottom-left"></div>
             <div class="card-scanner__corner card-scanner__corner--bottom-right"></div>
             <div class="card-scanner__laser-trail"></div>
             <div class="card-scanner__laser-beam"></div>
             <div class="card-scanner__card-slot"></div>
             <div class="card-scanner__result-icon"></div>
          </div>
       `;
       return scanner;
    },

  gamePanel(players, totalRounds) {
    const me = players.find(player => player.id === guestId) || players[0];
    const opponent = players.find(player => player.id !== guestId) || players[1];
   
    const panel = document.createElement('div');
    panel.classList.add('game-panel', 'game-panel--two-player');
    panel.innerHTML = `
       <div class="game-panel__scanner-area"></div>
   
       <div class="game-panel__match-info">
          <div class="game-panel__player game-panel__player--opponent">
             <div class="game-panel__avatar">
                <img class="game-panel__avatar-img" src="/HOME/images/dyn-pro.jpeg" alt="Opponent avatar">
             </div>
             <div class="game-panel__player-info">
                <span class="game-panel__player-name">${opponent.name}</span>
                <span class="game-panel__card-count">${opponent.hand.length} cards</span>
                <span class="game-panel__win-count">${opponent.wins} ${opponent.wins === 1 ? 'win' : 'wins'}</span>
             </div>
          </div>

          <div class="game-panel__rounds">
             <span class="game-panel__round-count">Rounds: ${totalRounds}</span>
          </div>
   
          <div class="game-panel__player game-panel__player--self game-panel__player--active">
             <div class="game-panel__avatar">
                <img class="game-panel__avatar-img" src="/HOME/images/dyn-rookie.jpeg" alt="Your avatar">
             </div>
             <div class="game-panel__player-info">
                <span class="game-panel__player-name">You</span>
                <span class="game-panel__card-count">${me.hand.length} cards</span>
                <span class="game-panel__win-count">${me.wins} ${me.wins === 1 ? 'win' : 'wins'}</span>
             </div>
          </div>
       </div>
    `;
   
    const scannerArea = panel.querySelector('.game-panel__scanner-area');
    scannerArea.appendChild(this.cardScanner());
   
    return panel;
   },

   actionBar() {
      const actionBar = document.createElement('div');
      actionBar.classList.add('action-bar');
      actionBar.innerHTML = `
         <p class="action-bar__text">Your turn</p>
         <div class="action-bar__buttons">
            <button class="action-bar__btn action-bar__btn--pick" type="button">Pick</button>
            <button class="action-bar__btn action-bar__btn--pass action-bar__btn--hidden" type="button">Pass</button>
         </div>
      `;
      return actionBar;
   }

};
