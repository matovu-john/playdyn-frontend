export function buildOverlay() {
    const overlay = document.createElement('div');
    overlay.className = 'overlay';
    return overlay;
}

export const modalBuilder = {
    gameOver: function(result) {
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
    }
}