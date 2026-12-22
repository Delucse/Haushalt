import {
    AUTH_DEMO,
    AUTH_LOGOUT,
    AUTH_TYPE,
    DATAFRAME_INIT_PROGRESS,
    DATAFRAME_RESET,
    FILE_RESET,
    FILE_SUCCESS,
    FILTER_RESET,
} from './types';

import { initDataframe } from './dataframeActions/initActions';

import { createDemoFiles } from '../utils/demoData';

// Starts the demo: the sample data of a single household is loaded like a
// local ZIP folder. Nothing is saved, changes only exist in the memory.
// Resolves with true if the data was analyzed successfully.
export const startDemo = () => async (dispatch, getState) => {
    // a former session is only reset locally (no logout from the cloud)
    dispatch({ type: AUTH_LOGOUT });
    dispatch({ type: FILE_RESET });
    dispatch({ type: DATAFRAME_RESET });
    dispatch({ type: FILTER_RESET });

    dispatch({ type: AUTH_TYPE, payload: 'lokal' });
    dispatch({ type: AUTH_DEMO, payload: true });
    dispatch({ type: DATAFRAME_INIT_PROGRESS, payload: true });
    dispatch({ type: FILE_SUCCESS, payload: createDemoFiles() });
    await dispatch(initDataframe());
    return !getState().message.error;
};
