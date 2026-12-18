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
        const gameOverModal = document.createElement('div');
        gameOverModal.className = 'game-over-modal';
        gameOverModal.innerHTML = `
            <header>
                <p class='eyebrow'>Game over</p>
            </header>
            <div class='modal-body'>
               <h2>${result.title}</h2>
               <p class='message'>${result.message}</p>
            </div>
            <footer>
                <a class='btn secondary-btn' href='../index.html'>Home</a>
                <button class='btn primary-btn' id='replay-btn'>Play Again</button>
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

    indicator(players) {
        const controller = document.createElement('div');
        controller.classList.add('two-player-controller');
        controller.innerHTML = `
            <div class="card-scanner">
              <div class="card-scanner__box">
                <div class="card-scanner__corner card-scanner__corner--top-left"></div>
                <div class="card-scanner__corner card-scanner__corner--top-right"></div>
                <div class="card-scanner__corner card-scanner__corner--bottom-left"></div>
                <div class="card-scanner__corner card-scanner__corner--bottom-right"></div>
                <div class="card-scanner__laser-trail"></div>
                <div class="card-scanner__laser-beam"></div>
              </div>
            </div>

            <div class='player-wrapper opponent'>
                <div class='avatar-container'>
                    <img class='avatar-img' src='/HOME/images/dyn-pro.jpeg' alt='User avatar'>
                </div>
                <div class='player-info'>
                    <span class='name'>${players[1].name}</span>
                    <span class='card-count'>${players[1].hand.length} cards</span>
                </div>
            </div>
            
            <div class='manager turn-indicator'>
                <p class='message'>Your turn</p>
                <button class='pass-btn'>Pass</button>
            </div>
            
            <div class='player-wrapper me active'>
                <div class='avatar-container'>
                    <img class='avatar-img' src='/HOME/images/dyn-rookie.jpeg' alt='User avatar'>
                </div>
                <div class='player-info'>
                    <span class='name'>${players[0].name}</span>
                    <span class='card-count'>${players[0].hand.length} cards</span>
                </div>
            </div>
        `;
        return controller;
    }
}