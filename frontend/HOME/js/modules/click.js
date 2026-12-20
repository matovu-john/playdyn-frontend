import { sendMessage } from "../../../shared/network/websocket.js";
import { guestId, guestName } from "../../../shared/guest-manager.js";

let currentInviteId = null;

export function setCurrentInviteId(id) {
    currentInviteId = id;
}

export const click = {
    playBot() {
        const btns = document.querySelectorAll('.bots-menu .bot-card__btn');
        btns.forEach((btn) => {
            btn.addEventListener('click', () => {
                const botId = btn.dataset.botId;
                if (!botId) return;

                const url = `${window.location.origin}/matatu/index.html?bot=${encodeURIComponent(botId)}`;
                window.location.href = url;
            });
        });
    },

    invite() {
        const createBtn = document.getElementById('create-invite-btn');
        const copyBtn = document.getElementById('copy-invite-btn');
        const linkInput = document.getElementById('invite-link-input');
        const startBtn = document.getElementById('start-match-btn');

        createBtn?.addEventListener('click', () => {
            createBtn.disabled = true;
            createBtn.textContent = 'Creating link...';

            sendMessage({
                path: '/api/invitations',
                action: 'create',
                gameType: 'matatu',
                playerId: guestId,
                playerName: guestName || 'Guest'
            });
        });

                copyBtn?.addEventListener('click', async () => {
            if (!linkInput?.value) return;

            let copied = false;

            // 1. Try modern Clipboard API first (works on HTTPS & localhost)
            if (navigator.clipboard && window.isSecureContext) {
                try {
                    await navigator.clipboard.writeText(linkInput.value);
                    copied = true;
                } catch {
                    copied = false;
                }
            }

            // 2. Fallback for mobile over HTTP (192.168.x.x) & strict iOS Safari
            if (!copied) {
                linkInput.removeAttribute('readonly');
                linkInput.focus();
                linkInput.select();
                linkInput.setSelectionRange(0, 99999); // Required for iOS Safari

                try {
                    copied = document.execCommand('copy');
                } catch {
                    copied = false;
                }

                linkInput.setAttribute('readonly', '');
                window.getSelection()?.removeAllRanges();
            }

            copyBtn.textContent = copied ? 'Copied!' : 'Hold link to copy';
            setTimeout(() => {
                copyBtn.textContent = 'Copy';
            }, 2000);
        });


        startBtn?.addEventListener('click', () => {
            if (!currentInviteId) return;
            startBtn.disabled = true;
            startBtn.textContent = 'Starting...';

            sendMessage({
                path: '/api/invitations',
                action: 'start',
                inviteId: currentInviteId,
                playerId: guestId
            });
        });
    }
};
