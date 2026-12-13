import { useDispatch, useSelector } from 'react-redux';
import { setAverage } from '../actions/filterActions';

import { Typography } from '@mui/material';

import IconButton from './IconButton';

const AverageButton = () => {
    const dispatch = useDispatch();
    const active = useSelector((state) => state.filter.average);
    // const interval = useSelector((state) => state.filter.time.interval);

    return (
        <IconButton
            onClick={() => dispatch(setAverage(!active))}
            aria-pressed={active}
            // tooltipProps={{
            //     title: `Durchschnitt je ${interval} ${active ? 'ausblenden' : 'anzeigen'}`,
            //     placement: 'bottom',
            // }}
            sx={{
                flexShrink: 0,
                alignSelf: 'flex-start',
                width: '33.6px',
                height: '33.6px',
                borderRadius: 0,
                // border: (theme) => `1px solid ${theme.palette.primary.main}`,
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
            <Typography
                component="span"
                sx={{ fontWeight: 'bold', fontSize: '1.1rem', lineHeight: 1 }}
            >
                Ø
            </Typography>
        </IconButton>
    );
};

export default AverageButton;
