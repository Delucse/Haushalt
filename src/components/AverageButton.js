import { useDispatch, useSelector } from 'react-redux';
import { setPrevFilterAverage } from '../actions/filterActions';

import { Box } from '@mui/material';

import Switch from './Switch';

const AverageButton = () => {
    const dispatch = useDispatch();
    const active = useSelector((state) =>
        state.filter.prev.average !== undefined
            ? state.filter.prev.average
            : state.filter.average,
    );

    return (
        <Box
            sx={{
                height: '56px',
                boxSizing: 'border-box',
                alignItems: 'center',
                display: 'flex',
                padding: '0 14px',
                border: '1px solid rgba(0, 0, 0, 0.23)',
            }}
        >
            <Switch
                label="Durchschnitt"
                checked={active}
                onChange={(e) =>
                    dispatch(setPrevFilterAverage(e.target.checked))
                }
            />
        </Box>
    );
};

export default AverageButton;
