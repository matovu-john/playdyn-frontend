export const build = {
    cardFront(cardData) {
        const card = document.createElement('div');
        card.classList.add('card', 'is-black', 'matatu-card');

    card.id = cardData.id;

    card.innerHTML = `
    
        <div class='card-top-left'>
            <span class='rank'>${cardData.rank}</span>
            <span class='suit'>${cardData.suit}</span>
        </div>
        <div class='card-center'>
            <span class='suit big'>${cardData.suit}</span>
        </div>
        <div class='card-bottom-right'>
            <span class='rank'>${cardData.rank}</span>
            <span class='suit'>${cardData.suit}</span>
        </div>
    `;

    
    if (cardData.suit === '♥' || cardData.suit === '♦') {
        card.style.color = 'red';
    } else {
        card.style.color = 'black';
    }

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

    indicator() {
        const controller = document.createElement('div');
        controller.classList.add('two-player-controller');
        controller.innerHTML = `
            <div class='player-wrapper opponent active'>
                <div class='avatar-container' src='' alt='player-avatar'>
                    <span class='avatar-fallback'>B</span>
                    <img class='avatar-img' src='' alt='User avatar'>
                </div>
                <div class='player-info'>
                    <span class='name'>Bright</span>
                    <p>Cards: <span class='card-count'>5</span> </p
                </div>
            </div>
            <div class='manager turn-indicator'>
                <p class='message'>Bright's turn</p>
                <button class='pass-btn'>Pass</button>
            </div>
            <div class='player-wrapper me'>
            <div class='avatar-container' src='' alt='player-avatar'>
                    <span class='avatar-fallback'>B</span>
                    <img class='avatar-img' src='' alt='User avatar'>
                </div>
                <div class='player-info'>
                    <span class='name'>You</span>
                    <p>Cards: <span class='card-count'>8</span> </p>
                </div>
            </div>
        `;
        return controller;
    }
}