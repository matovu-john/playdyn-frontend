import { WEBSOCKET_URL } from "../config/config.js";
import {guestId} from "../guest-manager.js";

let socket = null;
let queue = [];
//console.log(socket)

function connect() {
    socket = new WebSocket(WEBSOCKET_URL);
    socket.addEventListener('open', ()=> {
        console.log('Successfully connected to Playdyn backend with WEBSOCKET_URL', WEBSOCKET_URL);
        socket.send(JSON.stringify({type: 'storeUser', userId: guestId}));
        queue.forEach(msg => socket.send(JSON.stringify(msg)));
        queue = [];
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
    socket.addEventListener('message', (event) => {
        callback(JSON.parse(event.data));
    });
}
//onMessage();

socket.addEventListener('close', ()=> {
    setTimeout(connect, 3000);
    alert('Connection closed, refreshing the page might fix it');
});