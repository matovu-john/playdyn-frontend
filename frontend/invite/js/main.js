import { sendMessage, onMessage } from "../../shared/network/websocket.js";
import { guestId, guestToken, guestName, saveGuestCredentials } from "../../shared/guest-manager.js";

const url = new URL(window.location.href);
const inviteId = url.searchParams.get('id');

const loadingState = document.getElementById('invite-loading');
const detailsState = document.getElementById('invite-details');
const waitingState = document.getElementById('invite-waiting');
const closedState = document.getElementById('invite-closed');

const gameNameEl = document.getElementById('invite-game-name');
const hostNameEl = document.getElementById('invite-host-name');
const createdAtEl = document.getElementById('invite-created-at');
const nameInput = document.getElementById('guest-name-input');
const acceptBtn = document.getElementById('accept-invite-btn');
const rejectBtn = document.getElementById('reject-invite-btn');
const waitingTextEl = document.getElementById('invite-waiting-text');
const closedTitleEl = document.getElementById('invite-closed-title');
const closedReasonEl = document.getElementById('invite-closed-reason');

function showState(targetEl) {
    [loadingState, detailsState, waitingState, closedState].forEach((el) => {
        el?.classList.add('invite-card__state--hidden');
    });
    targetEl?.classList.remove('invite-card__state--hidden');
}

function formatCreatedTime(utcString) {
    if (!utcString) return 'Just now';
    // SQLite CURRENT_TIMESTAMP is UTC ("YYYY-MM-DD HH:MM:SS")
    const date = new Date(utcString.replace(' ', 'T') + 'Z');
    if (Number.isNaN(date.getTime())) return utcString;
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

function formatGameTitle(gameType) {
    if (!gameType) return 'Matatu';
    return gameType.charAt(0).toUpperCase() + gameType.slice(1);
}

if (guestName && guestName !== 'Guest' && nameInput) {
    nameInput.value = guestName;
}

if (!inviteId) {
    closedTitleEl.textContent = 'Invalid Link';
    closedReasonEl.textContent = 'No invitation ID was found in this link.';
    showState(closedState);
} else {
    // Request invitation details (queued automatically until guest auth finishes)
    sendMessage({
        path: '/api/invitations',
        action: 'get-info',
        inviteId,
        playerId: guestId
    });
}

onMessage((message) => {
    if (message.path !== '/api/invitations') return;

    // 1. Received invitation details
    if (message.action === 'invite-info') {
        if (!message.ok) {
            closedTitleEl.textContent = 'Invitation Unavailable';
            closedReasonEl.textContent = message.reason || 'This link is no longer valid.';
            showState(closedState);
            return;
        }

        const { invite } = message;

        if (invite.status !== 'open') {
            closedTitleEl.textContent = invite.status === 'closed' ? 'Slot Already Taken' : 'Invitation Closed';
            closedReasonEl.textContent = invite.status === 'closed'
                ? 'Someone else has already accepted this invitation.'
                : 'This invitation was declined or closed.';
            showState(closedState);
            return;
        }

        gameNameEl.textContent = formatGameTitle(invite.gameType);
        hostNameEl.textContent = invite.hostName;
        createdAtEl.textContent = formatCreatedTime(invite.createdAt);
        showState(detailsState);
        return;
    }

    // 2. Friend accepted the invitation
    if (message.action === 'invite-accepted') {
        if (!message.ok) {
            closedTitleEl.textContent = 'Slot Already Taken';
            closedReasonEl.textContent = message.reason || 'Another player joined just before you.';
            showState(closedState);
            return;
        }

        waitingTextEl.textContent = `You joined ${message.hostName}'s table! Waiting for them to click Start...`;
        showState(waitingState);
        return;
    }

    // 3. Friend declined the invitation
    if (message.action === 'invite-declined') {
        window.location.href = `${window.location.origin}/index.html`;
        return;
    }

    // 4. Host clicked Start: redirect directly into the Matatu game session!
    if (message.action === 'match-started' && message.ok) {
        window.location.href = `${window.location.origin}/matatu/index.html?id=${message.gameId}`;
    }
});

acceptBtn?.addEventListener('click', () => {
    acceptBtn.disabled = true;
    rejectBtn.disabled = true;
    acceptBtn.textContent = 'Joining...';

    const chosenName = nameInput?.value.trim() || guestName || 'Guest';
    if (guestId && guestToken) {
        saveGuestCredentials({ id: guestId, token: guestToken, name: chosenName });
    }

    sendMessage({
        path: '/api/invitations',
        action: 'accept',
        inviteId,
        playerId: guestId,
        playerName: chosenName
    });
});

rejectBtn?.addEventListener('click', () => {
    rejectBtn.disabled = true;
    sendMessage({
        path: '/api/invitations',
        action: 'decline',
        inviteId,
        playerId: guestId
    });
});
