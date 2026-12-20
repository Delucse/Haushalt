import React from 'react';
import ReactDOM from 'react-dom/client';

import { Provider } from 'react-redux';
import store from './store';

import { BrowserRouter as Router } from 'react-router-dom';

import { LocalizationProvider } from '@mui/x-date-pickers';
import { AdapterMoment } from '@mui/x-date-pickers/AdapterMoment';
import 'moment/locale/de';

import './index.css';
import App from './App';
import * as serviceWorkerRegistration from './serviceWorkerRegistration';
import { snackbarMessage } from './actions/messageActions';
import {
    applyUpdate,
    consumeUpdated,
    setWaitingRegistration,
} from './utils/serviceWorkerUpdate';
// import reportWebVitals from './reportWebVitals';

// the page was just reloaded to activate a new version: tell the user
if (consumeUpdated()) {
    store.dispatch(snackbarMessage('Die App wurde aktualisiert.'));
}

const root = ReactDOM.createRoot(document.getElementById('delucse'));
root.render(
    // <React.StrictMode>
    <LocalizationProvider dateAdapter={AdapterMoment} adapterLocale="de">
        <Router>
            <Provider store={store}>
                <App />
            </Provider>
        </Router>
    </LocalizationProvider>,
    // </React.StrictMode>
);

// If you want your app to work offline and load faster, you can change
// unregister() to register() below. Note this comes with some pitfalls.
// Learn more about service workers: https://cra.link/PWA
// shows the (persistent) update toast, see Toast.js
const notifyUpdate = (registration) => {
    setWaitingRegistration(registration);
    store.dispatch(
        snackbarMessage(
            'Eine neue Version ist verfügbar - jetzt aktualisieren!',
            'updateApp',
            false,
        ),
    );
};

serviceWorkerRegistration.register({
    // a new version was found while the app is open: tell the user
    onUpdate: notifyUpdate,
    // a new version was already waiting when the app was opened (e.g. the page
    // was only reloaded): activate it right away so the newest version is
    // shown. If that was just done (reload loop protection) or does not work,
    // the toast is shown instead; it can be closed and comes back next time.
    onWaitingAtStart: (registration) => {
        let last = 0;
        try {
            last = Number(sessionStorage.getItem('updateAppliedAt')) || 0;
        } catch (e) {
            // storage not available
        }
        if (Date.now() - last < 30000) {
            notifyUpdate(registration);
            return;
        }
        try {
            sessionStorage.setItem('updateAppliedAt', String(Date.now()));
        } catch (e) {
            // storage not available
        }
        setWaitingRegistration(registration);
        applyUpdate();
    },
});

// If you want to start measuring performance in your app, pass a function
// to log results (for example: reportWebVitals(console.log))
// or send to an analytics endpoint. Learn more: https://bit.ly/CRA-vitals
// reportWebVitals();
