export const build = {
    overlay() {
        const overlay = document.createElement('div');
        overlay.classList.add('overlay');
        overlay.innerHTML = `
            <span class='close-modal-btn'>&times;</span>
        `;
        return overlay;
    },

    botMenu: function(bots) {
        const botsMenu = document.querySelector('.bots-menu');
        botsMenu.classList.add('bots-menu');
       
        bots.forEach((bot) => {
           botsMenu.appendChild(this.botCard(bot)); 
        });

        return botsMenu;
    },

    botCard(bot) {
        const botCard = document.createElement('div');
        botCard.className = 'bot-card';
        botCard.innerHTML = `
            <img src=${bot.imageUrl} class='player-avatar' alt='player avatar'>
            <span class='player-name'>${bot.name}</span>
             <p class='player-description'>${bot.level}</p>
           <button class='play-btn'>Play</button>
        `;
        return botCard;
    }
}