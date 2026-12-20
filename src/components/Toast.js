import { useEffect } from 'react';

import { useSelector } from 'react-redux';

import IconButton from './IconButton';

import { styled, useMediaQuery, useTheme } from '@mui/material';

import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

import Icon from '@mdi/react';
import { mdiClose } from '@mdi/js';

import { applyUpdate } from '../utils/serviceWorkerUpdate';

function CloseButton({ close }) {
    return (
        <IconButton
            onClick={close}
            sx={{
                paddingRight: '6px',
                color: (theme) => theme.palette.primary.contrastText,
                marginLeft: 'auto',
            }}
        >
            <Icon path={mdiClose} size={0.7} />
        </IconButton>
    );
}

const StyledToastContainer = styled(ToastContainer)({
    '@media only screen and (max-width: 600px)': {
        '.Toastify__toast': {
            '--toastify-toast-width': 'calc(100% + 8px - 72px) !important',
        },
    },
});

// content of the update toast: a click on it activates the new version
function UpdateMessage({ message }) {
    return (
        <div
            onClick={applyUpdate}
            style={{
                margin: '-14px 0 -14px -14px',
                padding: '14px 0 14px 14px',
                cursor: 'pointer',
                flexGrow: 1,
            }}
        >
            {message}
        </div>
    );
}

function Toast() {
    const art = useSelector((state) => state.message.art);
    const message = useSelector((state) => state.message.message);
    const type = useSelector((state) => state.message.type);
    const autoClose = useSelector((state) => state.message.autoClose);

    const theme = useTheme();

    // the type gets a timestamp appended (see messageReducer)
    const isUpdateApp =
        typeof type === 'string' && type.startsWith('updateApp');

    useEffect(() => {
        if (art === 'snackbar') {
            if (isUpdateApp) {
                // stays until it is closed or the new version is activated
                toast(<UpdateMessage message={message} />, {
                    toastId: 'updateApp',
                    autoClose: false,
                    closeOnClick: false,
                });
            } else {
                toast(message);
            }
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [art, message, type]);

    return (
        <StyledToastContainer
            position="bottom-left"
            autoClose={autoClose === false ? false : 3000}
            limit={4}
            hideProgressBar={false}
            newestOnTop={true}
            closeOnClick
            rtl={false}
            pauseOnFocusLoss
            draggable
            pauseOnHover
            closeButton={CloseButton}
            style={{
                marginBottom: useMediaQuery(theme.breakpoints.down('sm'))
                    ? 'calc(56px - 8px)'
                    : '-8px',
                marginLeft: '-8px',
                '--toastify-toast-width': '470px',
                '--toastify-z-index': 1299,
                '--toastify-color-light': theme.palette.primary.main,
                '--toastify-text-color-light':
                    theme.palette.primary.contrastText,
                '--toastify-color-progress-light': theme.palette.primary.light,
            }}
        />
    );
}

export default Toast;
