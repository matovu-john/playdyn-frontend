import { initAppShell } from "../../shared/app-shell.js";
import { getGameSesstion } from "./modules/network.js";
import { network } from "../../shared/network/network.js";
import { build } from "./modules/builders/ui/build.js";
import { renderCutterCard, renderDrawableCards } from "./modules/handlers/draw-pile-section-handler.js";
import { applyOverlap } from "./modules/handlers/overlapHandler.js";
import { clicks } from "./modules/handlers/click-handler.js";
import { guestId } from "../../shared/guest-manager.js";
import { onMessageHandler, setCurrentGame } from "./modules/handlers/on-message-handler.js";
import { updateGamePanel } from "./modules/handlers/game-panel-handler.js";
import { actionBar } from "./modules/handlers/action-bar-handler.js";
import { initChatFooter } from "./modules/handlers/chat-footer-handler.js";
import { helpers } from "./modules/helpers.js";

// Initialize shared sticky header + global notification/message listeners
initAppShell();

const url = new URL(window.location.href);
export let gameId = url.searchParams.get('id');
const selectedBotId = url.searchParams.get('bot');

// Register WebSocket message listener once on startup
onMessageHandler();

if (gameId) {
    const existingGame = await getGameSesstion(gameId);
    if (existingGame) {
        renderGame(existingGame);
    } else {
        startNewGame();
    }
} else {
    startNewGame();
}

function startNewGame() {
    const opponents = selectedBotId
        ? [{ id: selectedBotId, type: 'computer' }]
        : null; // Falls back to a random bot in network.reqGameCreation()

    network.reqGameCreation(opponents);
}

export function renderGame(game) {
    // 1. Keep exported gameId & on-message-handler currentGame in sync on every load/refresh
    setCurrentGame(game);
    gameId = game.id;
    const currentUrl = new URL(window.location.href);
    if (currentUrl.searchParams.get('id') !== game.id) {
        currentUrl.searchParams.set('id', game.id);
        window.history.replaceState(null, '', currentUrl);
    }

    // 2. Clean up any previous board, action bar, scanner, suit menu, or game-over overlay (for replays)
    const gameContainer = document.querySelector('.game-container');
    gameContainer.innerHTML = '';
    document.querySelector('.action-bar')?.remove();
    document.querySelector('.card-scanner')?.remove();
    document.querySelector('.overlay')?.remove();
    document.querySelector('.suit-menu')?.remove();
    document.querySelector('.chat-footer')?.remove();

    // 3. Build table, hands, discard pile, game panel, action bar, scanner, and chat footer
    prepareGame(game);

    const discardPileArea = document.querySelector('.discard-pile-area');
    const discardPile = build.discardPile();
    discardPileArea.appendChild(discardPile);

    game.discardPile.forEach((c) => {
        const card = build.cardFront(c);
        const angle = `${Math.floor(Math.random() * 101) - 50}`;
        card.style.transform = `rotate(${angle}deg)`;
        discardPile.appendChild(card);
    });

    // Position scanner directly below the rendered discard pile
    helpers.positionCardScanner();

    // 4. Bind interactions for this fresh board
    clicks.play();
    clicks.draw();
    clicks.pass();

    // 5. Restore pending suit menu if the game was refreshed after an Ace was played
    if (game.awaitingSuitChange) {
        helpers.renderSuitMenu(game.currentPlayerId);
        actionBar.hideButtons();
        actionBar.setText('');

        if (game.currentPlayerId === guestId) {
            clicks.suit(game.currentPlayerId);
        }
    }

    // 5b. Restore chosen suit badge on the top card if a suit was already selected before refresh
    if (!game.awaitingSuitChange && game.newSuit) {
        helpers.renderSelectedSuitBadge(game.newSuit);
    }

    // 6. Restore game-over screen if a finished session was refreshed
    if (game.status === 'finished' || game.gameOver) {
        updateGamePanel(null, game.players, false, game.totalRounds);
        actionBar.hideButtons();
        actionBar.setText('');

        game.players.forEach((player) => {
            if (player.id === guestId) return;
            player.hand.forEach((card) => {
                const cardBack = document.getElementById(card.id);
                if (cardBack) {
                    cardBack.replaceWith(build.cardFront(card));
                }
            });
        });

        const appWrapper = document.querySelector('.app-wrapper');
        const overlay = build.overlay();
        appWrapper.appendChild(overlay);

        const isDraw = game.winner === null;
        const isUserWinner = game.winner === guestId;
        const winner = game.players.find(p => p.id === game.winner);
        const winnerName = winner?.name || 'Opponent';

        const result = {
            outcome: isDraw ? 'draw' : (isUserWinner ? 'won' : 'lost'),
            title: isDraw ? 'Draw' : (isUserWinner ? 'You won' : 'You lost'),
            message: helpers.formatWinReason(game.winReason, winnerName, isUserWinner)
        };

        const gameOverModal = build.gameOver(result);
        overlay.appendChild(gameOverModal);
        clicks.replay();
    }

    // 7. Hide the initial loader if it is still visible
    const loader = document.querySelector('.loader-wrapper');
    if (loader && loader.style.display !== 'none') {
        const loadingText = document.querySelector('.loading-text');
        if (loadingText) {
            loadingText.textContent = 'Loaded';
            loadingText.style.color = 'green';
        }
        loader.style.opacity = '0';
        setTimeout(() => {
            loader.style.display = 'none';
        }, 2100);
    }
}

function prepareGame(game) {
    const playerCount = game.players.length;
    const gameContainer = document.querySelector('.game-container');

    if (playerCount === 2) {
        const container = build.table2();
        gameContainer.appendChild(container);

        const hands = document.querySelectorAll('.hand');
        const me = game.players.find(player => player.id === guestId) || game.players[0];
        const opponent = game.players.find(player => player.id !== me.id) || game.players[1];

        for (let i = 0; i < hands.length; i++) {
            if (hands[i].classList.contains('human-hand')) {
                hands[i].id = me.id;
            } else {
                hands[i].id = opponent.id;
            }
        }

        hands.forEach((hand) => {
            const player = game.players.find(p => p.id === hand.id);
            const observer = new MutationObserver(() => {
                applyOverlap(hand.id);
            });
            observer.observe(hand, { childList: true });

            player.hand.forEach((cardData) => {
                const card = player.id !== me.id
                    ? build.cardBack(cardData.id)
                    : build.cardFront(cardData);
                hand.appendChild(card);
            });
        });

        const myHand = document.getElementById(me.id);
        const cardObserver = new MutationObserver((mutations) => {
            mutations.forEach((mutation) => {
                mutation.addedNodes.forEach((card) => {
                    clicks.play(card);
                });
            });
        });
        cardObserver.observe(myHand, { childList: true });

        renderCutterCard(game.cutter);
        renderDrawableCards(game.drawPile);

        const controllerSection = document.querySelector('.controller-section');
        const controller = build.gamePanel(game.players, game.totalRounds);
        controllerSection.appendChild(controller);

        const actionBarEl = build.actionBar();
        const scannerEl = build.cardScanner();
        const appWrapper = document.querySelector('.app-wrapper');
        appWrapper.appendChild(actionBarEl);
        appWrapper.appendChild(scannerEl);
        helpers.positionActionBar();

        // Mount in-game chat footer targeting the current opponent
        initChatFooter(opponent);

        updateGamePanel(game.currentPlayerId, game.players, game.hasDrawnThisTurn, game.totalRounds);
    }
}

window.addEventListener('resize', () => {
    const hands = document.querySelectorAll('.hand');
    hands.forEach(hand => applyOverlap(hand.id));
    helpers.positionActionBar();
    helpers.positionCardScanner();

    const suitMenu = document.querySelector('.suit-menu');
    if (suitMenu && suitMenu.querySelectorAll('.suit').length === 1) {
        helpers.renderSelectedSuitBadge(suitMenu.textContent.trim());
    }
});
