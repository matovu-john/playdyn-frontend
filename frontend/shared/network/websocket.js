import { WEBSOCKET_URL } from "../config/config.js";
import { guestId } from "../guest-manager.js";

let socket = null;
let queue = [];
let messageListeners = []; // Store callbacks so they survive reconnects
let reconnectAttempts = 0;

function connect() {
    socket = new WebSocket(WEBSOCKET_URL);

    socket.addEventListener('open', () => {
        console.log('Successfully connected to Playdyn backend');
        reconnectAttempts = 0; // Reset timer backoff on success

        // Re-register this user on the server
        socket.send(JSON.stringify({ type: 'storeUser', userId: guestId }));

        // Flush any queued messages
        queue.forEach(msg => socket.send(JSON.stringify(msg)));
        queue = [];
    });

    // Forward incoming messages to all registered callbacks
    socket.addEventListener('message', (event) => {
        const data = JSON.parse(event.data);
        messageListeners.forEach(callback => callback(data));
    });

    // Attach close listener to EVERY new socket instance
    socket.addEventListener('close', () => {
        // Exponential backoff (1s, 2s, 4s... max 15s) + random jitter
        const delay = Math.min(1000 * Math.pow(2, reconnectAttempts), 15000) + Math.random() * 1000;
        reconnectAttempts++;

        console.log(`Connection closed. Reconnecting in ${Math.round(delay)}ms...`);
        setTimeout(connect, delay);
    });
}

connect();

export function sendMessage(message) {
    if (!socket || socket.readyState !== WebSocket.OPEN) {
        queue.push(message);
        return false;
    }

    socket.send(JSON.stringify(message));
    return true;
}

export function onMessage(callback) {
    messageListeners.push(callback);
}
