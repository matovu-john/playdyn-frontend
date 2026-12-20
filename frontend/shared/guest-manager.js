const STORAGE_KEY = 'playdyn_guest_auth';

function loadStoredAuth() {
    try {
        const raw = localStorage.getItem(STORAGE_KEY);
        return raw ? JSON.parse(raw) : { id: null, token: null, name: null };
    } catch {
        return { id: null, token: null, name: null };
    }
}

const stored = loadStoredAuth();
export let guestId = stored.id;
export let guestToken = stored.token;
export let guestName = stored.name;

export function saveGuestCredentials({ id, token, name = 'Guest' }) {
    guestId = id;
    guestToken = token;
    guestName = name;
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ id, token, name }));
}

export function clearGuestCredentials() {
    guestId = null;
    guestToken = null;
    guestName = null;
    localStorage.removeItem(STORAGE_KEY);
}
