import { WEBSOCKET_URL } from "../config/config.js";
import {
    guestId,
    guestToken,
    guestName,
    saveGuestCredentials,
    clearGuestCredentials
} from "../guest-manager.js";

let socket = null;
let queue = [];
let messageListeners = [];
let reconnectAttempts = 0;
let isAuthenticated = false;

function flushQueue() {
    queue.forEach((msg) => {
        if ('playerId' in msg && !msg.playerId) msg.playerId = guestId;
        if (msg.actionData && 'playerId' in msg.actionData && !msg.actionData.playerId) {
            msg.actionData.playerId = guestId;
        }
        socket.send(JSON.stringify(msg));
    });
    queue = [];
}

function connect() {
    isAuthenticated = false;
    socket = new WebSocket(WEBSOCKET_URL);

    socket.addEventListener('open', () => {
        reconnectAttempts = 0;

        if (guestId && guestToken) {
            socket.send(JSON.stringify({
                type: 'verify-guest',
                userId: guestId,
                token: guestToken
            }));
        } else {
            socket.send(JSON.stringify({
                type: 'create-guest',
                name: guestName || 'Guest'
            }));
        }
    });

    socket.addEventListener('message', (event) => {
        const data = JSON.parse(event.data);

        // 1. Response to verify-guest
        if (data.type === 'verify-guest') {
            if (data.ok) {
                isAuthenticated = true;
                flushQueue();
            } else {
                // Credentials invalid or not found on server: clear and ask to create
                clearGuestCredentials();
                socket.send(JSON.stringify({
                    type: 'create-guest',
                    name: 'Guest'
                }));
            }
            return;
        }

        // 2. Response to create-guest
        if (data.type === 'create-guest' && data.ok) {
            saveGuestCredentials({
                id: data.id,
                token: data.token,
                name: data.name
            });
            isAuthenticated = true;
            flushQueue();
            return;
        }

        messageListeners.forEach(callback => callback(data));
    });

    socket.addEventListener('close', () => {
        isAuthenticated = false;
        const delay = Math.min(1000 * Math.pow(2, reconnectAttempts), 15000) + Math.random() * 1000;
        reconnectAttempts++;
        setTimeout(connect, delay);
    });
}

connect();

export function sendMessage(message) {
    if (!socket || socket.readyState !== WebSocket.OPEN || !isAuthenticated) {
        queue.push(message);
        return false;
    }

    socket.send(JSON.stringify(message));
    return true;
}

export function onMessage(callback) {
    messageListeners.push(callback);
}
