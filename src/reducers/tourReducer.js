import { TOUR_SET } from '../actions/types';

// mode: null | 'welcome' | 'steps' | 'end'
const initialState = {
    mode: null,
    step: 0,
};

const reducer = (state = initialState, action) => {
    switch (action.type) {
        case TOUR_SET:
            return { ...state, ...action.payload };
        default:
            return state;
    }
};

export default reducer;
