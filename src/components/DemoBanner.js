import { useDispatch, useSelector } from 'react-redux';
import { logout } from '../actions/authActions';
// import { startTour } from '../actions/tourActions';

import { useNavigate } from 'react-router-dom';

import { Box, Typography } from '@mui/material';

import Icon from '@mdi/react';
import { mdiInformationOutline } from '@mdi/js';

import Button from './Button';

// Bar of the demo: restart the tour, reset the sample data or leave the demo.
const DemoBanner = () => {
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const demo = useSelector((state) => state.auth.demo);

    return demo ? (
        <Box
            sx={{
                // display: 'grid',
                // gridTemplateColumns: 'auto 236px',
                display: { md: 'flex', sm: 'inherit' },
                alignItems: 'center',
                gap: '4px 12px',
                padding: '12px 24px',
                boxSizing: 'border-box',
                background: (theme) => `${theme.palette.primary.main}1f`,
            }}
        >
            <Box
                sx={{
                    gap: 'inherit',
                    display: 'flex',
                    flexWrap: 'wrap',
                    flexGrow: 1,
                }}
            >
                <Box
                    sx={{
                        display: 'flex',
                        color: (theme) => theme.palette.primary.main,
                    }}
                >
                    <Icon path={mdiInformationOutline} size={0.9} />
                </Box>
                <Typography variant="body2" sx={{ flex: '1 1 220px' }}>
                    <b>Demo-Modus</b> · Beispieldaten eines Single-Haushalts |
                    nichts wird gespeichert
                </Typography>
            </Box>
            <Box
                sx={{
                    display: 'flex',
                    flexWrap: 'wrap',
                    gap: 'inherit',
                    justifyContent: 'flex-end',
                    marginTop: { md: 0, xxs: '8px' },
                }}
            >
                {/* <Button
                    size="small"
                    onClick={() => dispatch(startTour())}
                    variant="outlined"
                >
                    Rundgang
                </Button> */}
                <Button
                    size="small"
                    onClick={() => {
                        dispatch(logout());
                        navigate('/');
                    }}
                    variant="outlined"
                >
                    zur Anmeldung
                </Button>
            </Box>
        </Box>
    ) : null;
};

export default DemoBanner;
