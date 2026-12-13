import { useDispatch, useSelector } from 'react-redux';
import { setAverage } from '../actions/filterActions';

import Icon from '@mdi/react';
import { mdiCircleOffOutline } from '@mdi/js';

import IconButton from './IconButton';

const AverageButton = () => {
    const dispatch = useDispatch();
    const active = useSelector((state) => state.filter.average);

    return (
        <IconButton
            onClick={() => dispatch(setAverage(!active))}
            sx={{
                width: '33.6px',
                height: '33.6px',
                color: (theme) =>
                    active
                        ? theme.palette.primary.main
                        : theme.palette.primary.light,
                background: (theme) => theme.palette.background.default,
                '&:hover': {
                    color: (theme) =>
                        active
                            ? theme.palette.primary.light
                            : theme.palette.primary.main,
                },
            }}
        >
            <Icon path={mdiCircleOffOutline} />
        </IconButton>
    );
};

export default AverageButton;
