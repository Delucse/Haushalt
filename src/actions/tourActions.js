import { TOUR_SET } from './types';

const HIDDEN_KEY = 'demoTourHidden';

const isHidden = () => {
    try {
        return localStorage.getItem(HIDDEN_KEY) === 'true';
    } catch (e) {
        return false;
    }
};

// Welcome dialog of the demo (unless the user chose not to see it again).
export const showTourWelcome = () => (dispatch) => {
    if (!isHidden()) {
        dispatch({ type: TOUR_SET, payload: { mode: 'welcome', step: 0 } });
    }
};

export const hideTourWelcome = () => (dispatch) => {
    try {
        localStorage.setItem(HIDDEN_KEY, 'true');
    } catch (e) {
        // without storage the dialog simply appears again
    }
    dispatch(closeTour());
};

export const startTour = () => ({
    type: TOUR_SET,
    payload: { mode: 'steps', step: 0 },
});

export const setTourStep = (step) => ({
    type: TOUR_SET,
    payload: { mode: 'steps', step },
});

export const endTour = () => ({
    type: TOUR_SET,
    payload: { mode: 'end', step: 0 },
});

export const closeTour = () => ({
    type: TOUR_SET,
    payload: { mode: null, step: 0 },
});
