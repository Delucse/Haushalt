import {
    AUTH_TYPE,
    AUTH_SUCCESS,
    AUTH_ERROR,
    AUTH_PROGRESS,
    AUTH_LOGOUT,
    AUTH_DEMO,
} from '../actions/types';

const initialState = {
    type: null,
    token: null,
    progress: false,
    // demo with sample data (nothing is saved)
    demo: false,
};

const reducer = (state = initialState, action) => {
    switch (action.type) {
        case AUTH_PROGRESS:
            return {
                ...state,
                progress: action.payload,
            };
        case AUTH_TYPE:
            return {
                ...state,
                type: action.payload,
                demo: false,
            };
        case AUTH_DEMO:
            return {
                ...state,
                demo: action.payload,
            };
        case AUTH_SUCCESS:
            return {
                ...state,
                token: action.payload,
                progress: false,
            };
        case AUTH_LOGOUT:
            return {
                ...state,
                type: null,
                token: null,
                demo: false,
            };
        case AUTH_ERROR:
            return {
                ...state,
                token: null,
                progress: false,
            };
        default:
            return state;
    }
};

export default reducer;
