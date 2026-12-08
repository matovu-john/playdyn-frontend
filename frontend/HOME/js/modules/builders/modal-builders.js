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
        chooseComputerPlayerModal.innerHTML = `
            <h2>Choose a computer player</h2>
            <div class='computer-players-wrapper'>
                <div class='computer-player-card'>
                    <img src='HOME/images/IMG-20251217-WA0001.jpg' class='player-avatar' alt='player avatar'>
                    <span class='player-name'>Dyn Rookie</span>
                     <p class='player-description'>Rookie is blur blur blur blur blur blur blur blur blur blur blur blur blur blur blur</p>
                   <a href='#' class='play-btn'>Play</a>
               </div>

               <div class='computer-player-card'>
                    <img src='HOME/images/IMG-20251217-WA0001.jpg' class='player-avatar' alt='player avatar'>
                    <span class='player-name'>Dyn Rookie</span>
                     <p class='player-description'>Rookie is blur blur blur blur blur blur blur blur blur blur blur blur blur blur blur</p>
                    <a href='#' class='play-btn'>Play</a>
               </div>

               <div class='computer-player-card'>
                    <img src='HOME/images/IMG-20251217-WA0001.jpg' class='player-avatar' alt='player avatar'>
                    <span class='player-name'>Dyn Rookie</span>
                     <p class='player-description'>Rookie is blur blur blur blur blur blur blur blur blur blur blur blur blur blur blur</p>
                      <a href='#' class='play-btn'>Play</a>
               </div>
            </div>
        `;
        console.log('hi')
        console.log(chooseComputerPlayerModal)
        return chooseComputerPlayerModal;
    }
}