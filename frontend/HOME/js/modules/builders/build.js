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
        const botMenu = document.createElement('div');
        botMenu.classList.add('bot-menu');
        const wrapper = document.createElement('div');
        wrapper.className = 'computer-players-wrapper';
        botMenu.appendChild(wrapper);
        
        bots.forEach((bot) => {
           wrapper.appendChild(this.botCard(bot)); 
        });

        return botMenu;
    },

    botCard(bot) {
        const botCard = document.createElement('div');
        botCard.className = 'computer-player-card';
        botCard.innerHTML = `
            <img src=${bot.avatar} class='player-avatar' alt='player avatar'>
            <span class='player-name'>${bot.name}</span>
             <p class='player-description'>Beginner</p>
           <button class='play-btn'>Play</button>
        `;
        return botCard;
    }
}