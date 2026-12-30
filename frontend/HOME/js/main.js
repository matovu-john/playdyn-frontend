import { initHeader, setBadgeCount, setUserAvatar } from "../../shared/header.js";
import { initAppShell } from "../../shared/app-shell.js";

import { network } from "../../shared/network/network.js";
initAppShell();
import { build } from "./modules/builders/build.js";
import { click, setCurrentInviteId } from "./modules/click.js";
import { onMessage } from "../../shared/network/websocket.js";

// Render header immediately before awaiting network calls
initHeader();

const bots = await network.getBotsData();
build.botMenu(bots);
click.playBot();
click.invite();

onMessage((message) => {
    if (message.path !== '/api/invitations') return;

    const createStep = document.querySelector('.invite-box__step--create');
    const waitingStep = document.querySelector('.invite-box__step--waiting');
    const linkInput = document.getElementById('invite-link-input');
    const statusText = document.getElementById('invite-status-text');
    const startBtn = document.getElementById('start-match-btn');

    if (message.action === 'invite-created' && message.ok) {
        setCurrentInviteId(message.inviteId);
        const inviteUrl = `${window.location.origin}/invite/index.html?id=${message.inviteId}`;

        if (linkInput) linkInput.value = inviteUrl;
        createStep?.classList.add('invite-box__step--hidden');
        waitingStep?.classList.remove('invite-box__step--hidden');
    }

    if (message.action === 'guest-joined' && message.ok) {
        if (statusText) {
            statusText.textContent = `${message.guestName} joined! Ready to start.`;
            statusText.classList.add('invite-box__status--joined');
        }
        startBtn?.classList.remove('invite-box__btn--hidden');
    }

    if (message.action === 'guest-declined' && message.ok) {
        if (statusText) {
            statusText.textContent = 'Your friend declined the invitation.';
            statusText.classList.remove('invite-box__status--joined');
        }
    }

    if (message.action === 'match-started' && message.ok) {
        window.location.href = `${window.location.origin}/matatu/index.html?id=${message.gameId}`;
    }
});
