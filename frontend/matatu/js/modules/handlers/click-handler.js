import { guestId } from "../../../../shared/guest-manager.js";
import { sendMessage } from "../../../../shared/network/websocket.js";
import { gameId } from "../../main.js";
import { scanner } from "./scanner.js";

const myId = guestId;

export const clicks = {
    play(card) {
        if (card) {
            bindListener(card);
        } else {
            const myCards = document.querySelectorAll(`#${myId} .card`);
            myCards.forEach((card) => {
                bindListener(card);
            });
        }

        function bindListener(card) {
            card.addEventListener('click', () => {
                if (scanner.isScanning()) return;
                scanner.start(card);

                sendMessage({
                    path: '/api/game-sessions',
                    gameType: 'matatu',
                    action: 'move',
                    gameId: gameId,
                    actionData: {
                        action: 'play-card',
                        playerId: guestId,
                        cardId: card.id
                    }
                });
            });
        }
    },

    draw() {
        const sendDrawRequest = () => {
            sendMessage({
                path: '/api/game-sessions',
                gameType: 'matatu',
                action: 'move',
                gameId: gameId,
                actionData: {
                    action: 'draw-card',
                    playerId: guestId
                }
            });
        };

        const cards = document.querySelectorAll('.drawable-card');
        cards.forEach((card) => {
            card.addEventListener('click', sendDrawRequest);
        });

        const pickBtn = document.querySelector('.action-bar__btn--pick');
        pickBtn?.addEventListener('click', sendDrawRequest);
    },

    pass() {
        const passBtn = document.querySelector('.action-bar__btn--pass');
        passBtn?.addEventListener('click', () => {
            sendMessage({
                path: '/api/game-sessions',
                gameType: 'matatu',
                action: 'move',
                gameId: gameId,
                actionData: {
                    action: 'pass-turn',
                    playerId: guestId
                }
            });
        });
    },

    suit(playerId = guestId) {
        if (playerId !== guestId) return;

        const suits = document.querySelectorAll('.suit-menu .suit');
        let suitChosen = false;

        suits.forEach((suit) => {
            suit.addEventListener('click', () => {
                if (suitChosen) return;
                suitChosen = true;

                const selectedSuit = suit.classList[1];
                suits.forEach((otherSuit) => {
                    if (!otherSuit.classList.contains(selectedSuit)) {
                        otherSuit.remove();
                    }
                });

                sendMessage({
                    path: '/api/game-sessions',
                    gameType: 'matatu',
                    action: 'move',
                    gameId: gameId,
                    actionData: {
                        action: 'change-suit',
                        playerId: guestId,
                        newSuit: suit.textContent
                    }
                });
            });
        });
    },

    replay() {
        document.getElementById('replay-btn')?.addEventListener('click', () => {
            sendMessage({
                path: '/api/game-sessions',
                gameType: 'matatu',
                action: 'replay',
                gameId: gameId,
                playerId: guestId
            });
        });
    }
};
