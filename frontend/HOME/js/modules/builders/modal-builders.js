const bots = [
    {name: 'Dyn Rookie', id: 'dynMaster', type: 'computer', avatar: 'HOME/images/IMG-20251217-WA0001.jpg'},
    {name: 'Dyn Pro', id: 'dynMaster', type: 'computer', avatar: 'HOME/images/IMG-20251217-WA0001.jpg'},
    {name: 'Dyn Master', id: 'dynMaster', type: 'computer', avatar: 'HOME/images/IMG-20251217-WA0001.jpg'},
];

export const modals = {
    buildModalWrapper: function() {
        const modalWrapper = document.createElement('div');
        modalWrapper.classList.add('modal-wrapper');
        modalWrapper.innerHTML = `
            <span class='close-modal-btn'>&times;</span>
        `;
        return modalWrapper;
    },

    buildChooseComputerPlayerModal: function(passedData) {
        const chooseComputerPlayerModal = document.createElement('div');
        chooseComputerPlayerModal.classList.add('choose-computer-player-modal');
        const wrapper = document.createElement('div');
        wrapper.className = 'computer-players-wrapper';
        chooseComputerPlayerModal.appendChild(wrapper);
        
        bots.forEach((bot) => {
           wrapper.appendChild(builder(bot)); 
        });
        
        console.log('hi')
        console.log(chooseComputerPlayerModal)
        return chooseComputerPlayerModal;
    }
}



function builder(bot) {
    const botCard = document.createElement('div');
    botCard.className = 'computer-player-card';
    botCard.innerHTML = `
        <img src=${bot.avatar} class='player-avatar' alt='player avatar'>
        <span class='player-name'>${bot.name}</span>
         <p class='player-description'>Beginner</p>
       <a href='#' class='play-btn'>Play</a>
    `;
    return botCard;
}

    
