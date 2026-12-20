export const build = {
    overlay() {
        const overlay = document.createElement('div');
        overlay.classList.add('overlay');
        overlay.innerHTML = `
            <span class="overlay__close-btn">&times;</span>
        `;
        return overlay;
    },

    botMenu(bots) {
        const botsMenu = document.querySelector('.bots-menu');
        if (!botsMenu) return null;

        botsMenu.innerHTML = '';
        bots.forEach((bot) => {
            botsMenu.appendChild(this.botCard(bot));
        });

        return botsMenu;
    },

    botCard(bot) {
        const botCard = document.createElement('div');
        botCard.classList.add('bot-card');
        botCard.innerHTML = `
            <img src="${bot.imageUrl}" class="bot-card__avatar" alt="${bot.name} avatar">
            <span class="bot-card__name">${bot.name}</span>
            <p class="bot-card__level">${bot.level}</p>
            <button class="bot-card__btn" type="button" data-bot-id="${bot.id}">Play</button>
        `;
        return botCard;
    }
};
