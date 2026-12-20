// Remembers the service worker registration that has a new app version
// waiting and activates it on request.

const UPDATED_KEY = 'appUpdated';

let registration = null;
let reloading = false;

export const setWaitingRegistration = (newRegistration) => {
    registration = newRegistration;
};

// Activates the waiting service worker and reloads the page as soon as it
// has taken control, so the newest version is shown afterwards.
export const applyUpdate = () => {
    if (!registration || !registration.waiting) {
        window.location.reload();
        return;
    }
    // remember the update across the reload to tell the user afterwards
    try {
        sessionStorage.setItem(UPDATED_KEY, '1');
    } catch (e) {
        // storage not available
    }
    navigator.serviceWorker.addEventListener('controllerchange', () => {
        if (reloading) return;
        reloading = true;
        window.location.reload();
    });
    registration.waiting.postMessage({ type: 'SKIP_WAITING' });
};

// True (once) if the page was just reloaded to activate a new version.
export const consumeUpdated = () => {
    try {
        const updated = sessionStorage.getItem(UPDATED_KEY) === '1';
        sessionStorage.removeItem(UPDATED_KEY);
        return updated;
    } catch (e) {
        return false;
    }
};
