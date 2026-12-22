import { useEffect, useRef } from 'react';

import { useDispatch } from 'react-redux';
import { startDemo } from '../actions/demoActions';
import { showTourWelcome } from '../actions/tourActions';

import { useNavigate } from 'react-router-dom';

import moment from 'moment';

import Loader from './Loader';

// Entry point /demo: loads the sample data without any login and opens the
// dashboard.
const Demo = () => {
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const started = useRef(false);

    useEffect(() => {
        if (started.current) return;
        started.current = true;
        dispatch(startDemo()).then((success) => {
            if (success) dispatch(showTourWelcome());
            navigate(success ? '/dashboard' : '/', {
                replace: true,
                state: { timestamp: moment().valueOf() },
            });
        });
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    return <Loader />;
};

export default Demo;
