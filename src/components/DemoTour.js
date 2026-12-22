import { useEffect, useLayoutEffect, useRef, useState } from 'react';

import { useDispatch, useSelector } from 'react-redux';
import { logout } from '../actions/authActions';
import {
    closeTour,
    endTour,
    // hideTourWelcome,
    setTourStep,
    // startTour,
} from '../actions/tourActions';

import { useLocation, useNavigate } from 'react-router-dom';

import { Box, Paper, Typography } from '@mui/material';

import Icon from '@mdi/react';
import { mdiCheck, mdiInformationOutline } from '@mdi/js';

import Button from './Button';
import Dialog from './Dialog';

// The steps of the tour. `path` is opened automatically, `target` is a CSS
// selector of the highlighted element. If the element is not available (e.g.
// a hidden dashboard tile), the step is shown without highlighting.
const steps = [
    {
        path: '/dashboard',
        target: '[data-tour="stats"]',
        title: 'Dashboard',
        text: 'Hier siehst du Einnahmen, Ausgaben und deren Anteile auf einen Blick. Daneben und darunter folgen die Diagramme.',
    },
    {
        path: '/dashboard',
        target: '[data-tour="filter"]',
        title: 'Filter & Zeitraum',
        text: 'Ein Klick auf die Filterleiste öffnet den Filter: Zeitraum, Intervall, Kategorien und Tags einschränken oder statt der Summen den Durchschnitt anzeigen.',
    },
    {
        path: '/dashboard',
        target: '[data-tour="fullscreen"]',
        title: 'Diagramme im Detail',
        text: 'Jedes Diagramm lässt sich im Vollbild öffnen, um Werte genauer zu betrachten.',
    },
    {
        path: '/dashboard',
        target: '[data-tour="nav-add"]',
        title: 'Umsätze erfassen',
        text: 'Mit diesem Symbol legst du neue Umsätze, Abschlüsse und Umbuchungen an, inklusive Kategorie und Tags.',
    },
    {
        path: '/umsatz',
        target: '[data-tour="nav-search"]',
        title: 'Suchen & bearbeiten',
        text: 'Über die Lupe findest du alle Umsätze, Abschlüsse und Umbuchungen. Dort lassen sie sich durchsuchen, ändern und löschen.',
    },
    {
        path: '/abschluss',
        target: '[data-tour="content"]',
        title: 'Abschluss',
        text: 'Am Monatsende trägst du Kontostand und Bargeld ein. Daraus berechnet die App, wie viel Geld keinem Umsatz zugeordnet ist („nicht gelistet“).',
    },
    {
        path: '/umsatz/wiederkehrend',
        target: '[data-tour="tabs"]',
        title: 'Wiederkehrende Posten',
        text: 'Regelmäßige Posten wie Miete oder Gehalt legst du einmal an, die App erzeugt sie jeden Monat. Hier findest du auch Kategorien und Einstellungen.',
    },
];

const spacing = 6;

// first matching element that is actually visible (the navigation exists
// twice, once for wide and once for narrow screens)
const findTarget = (selector) => {
    const elements = document.querySelectorAll(selector);
    for (const element of elements) {
        const rect = element.getBoundingClientRect();
        if (rect.width > 0 && rect.height > 0) return element;
    }
    return null;
};

const toRect = (rect) => ({
    top: Math.round(rect.top),
    left: Math.round(rect.left),
    width: Math.round(rect.width),
    height: Math.round(rect.height),
});

const sameRect = (a, b) =>
    a === b ||
    (a &&
        b &&
        a.top === b.top &&
        a.left === b.left &&
        a.width === b.width &&
        a.height === b.height);

// position of the card: below the target, otherwise above, otherwise at the
// bottom of the screen
const place = (rect, width, height) => {
    const viewWidth = window.innerWidth;
    const viewHeight = window.innerHeight;
    const margin = 16;
    const gap = 14;

    if (!rect) {
        return {
            left: Math.max(margin, (viewWidth - width) / 2),
            top: Math.max(margin, (viewHeight - height) / 2),
        };
    }

    const bottom = rect.top + rect.height + spacing;
    const spaceBelow = viewHeight - bottom;
    const spaceAbove = rect.top - spacing;

    let top;
    if (spaceBelow >= height + gap + margin) {
        top = bottom + gap;
    } else if (spaceAbove >= height + gap + margin) {
        top = rect.top - spacing - gap - height;
    } else {
        top = viewHeight - height - margin;
    }

    const left = Math.min(
        Math.max(margin, rect.left + rect.width / 2 - width / 2),
        Math.max(margin, viewWidth - width - margin),
    );

    return { left, top };
};

const Step = ({ index }) => {
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const { pathname } = useLocation();

    const step = steps[index];

    const [rect, setRect] = useState(null);
    const [waited, setWaited] = useState(false);
    const [height, setHeight] = useState(200);
    const [viewWidth, setViewWidth] = useState(window.innerWidth);

    const card = useRef(null);

    // open the page of the step
    useEffect(() => {
        if (pathname !== step.path) navigate(step.path);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [index]);

    // find and track the highlighted element
    useEffect(() => {
        setRect(null);
        setWaited(false);

        let scrolled = false;
        const timeout = setTimeout(() => setWaited(true), 2000);

        const update = () => {
            setViewWidth(window.innerWidth);
            const element = findTarget(step.target);
            if (!element) {
                setRect((prev) => (prev ? null : prev));
                return;
            }
            let bounds = element.getBoundingClientRect();
            if (
                !scrolled &&
                bounds.height < window.innerHeight - 140 &&
                (bounds.top < 70 || bounds.bottom > window.innerHeight - 70)
            ) {
                scrolled = true;
                element.scrollIntoView({ block: 'center' });
                bounds = element.getBoundingClientRect();
            }
            scrolled = true;
            const measured = toRect(bounds);
            setRect((prev) => (sameRect(prev, measured) ? prev : measured));
        };

        update();
        const interval = setInterval(update, 120);
        return () => {
            clearTimeout(timeout);
            clearInterval(interval);
        };
    }, [index, step.target]);

    // height of the card (depends on the text and the screen width)
    // eslint-disable-next-line
    useLayoutEffect(() => {
        if (card.current) {
            const measured = card.current.offsetHeight;
            if (measured && measured !== height) setHeight(measured);
        }
    });

    // keyboard operation
    useEffect(() => {
        const onKey = (event) => {
            if (event.key === 'Escape') dispatch(closeTour());
            if (event.key === 'ArrowRight') goNext();
            if (event.key === 'ArrowLeft' && index > 0)
                dispatch(setTourStep(index - 1));
        };
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    });

    useEffect(() => {
        const button = card.current?.querySelector('[data-next]');
        if (button) button.focus();
    }, [index]);

    const goNext = () => {
        if (index < steps.length - 1) {
            dispatch(setTourStep(index + 1));
        } else {
            navigate('/dashboard');
            dispatch(endTour());
        }
    };

    const width = Math.min(380, viewWidth - 32);
    const position = place(rect, width, height);
    const ready = rect || waited;

    return (
        <>
            {/* blocks the page, so the tour is operated with its buttons */}
            <Box
                sx={{
                    position: 'fixed',
                    inset: 0,
                    zIndex: 1450,
                    background: !rect ? 'rgba(0, 0, 0, 0.55)' : 'transparent',
                    visibility: ready ? 'visible' : 'hidden',
                }}
            />
            {rect && (
                <Box
                    sx={{
                        position: 'fixed',
                        top: rect.top - spacing,
                        left: rect.left - spacing,
                        width: rect.width + 2 * spacing,
                        height: rect.height + 2 * spacing,
                        boxSizing: 'border-box',
                        zIndex: 1450,
                        pointerEvents: 'none',
                        boxShadow: '0 0 0 9999px rgba(0, 0, 0, 0.55)',
                        outline: '3px solid #fff',
                    }}
                />
            )}
            <Paper
                ref={card}
                role="dialog"
                aria-label="Rundgang"
                elevation={8}
                sx={{
                    position: 'fixed',
                    zIndex: 1451,
                    top: position.top,
                    left: position.left,
                    width,
                    boxSizing: 'border-box',
                    borderRadius: 0,
                    border: (theme) =>
                        `3px solid ${theme.palette.primary.main}`,
                    padding: '16px 18px 12px',
                    visibility: ready ? 'visible' : 'hidden',
                }}
            >
                <Typography
                    variant="caption"
                    component="div"
                    sx={{
                        letterSpacing: '.06em',
                        textTransform: 'uppercase',
                        color: (theme) => theme.palette.text.secondary,
                    }}
                >
                    Schritt {index + 1} von {steps.length}
                </Typography>
                <Typography
                    variant="h6"
                    component="div"
                    sx={{ fontWeight: 'bold', margin: '4px 0 6px' }}
                >
                    {step.title}
                </Typography>
                <Typography variant="body2" sx={{ lineHeight: 1.5 }}>
                    {step.text}
                </Typography>
                <Box
                    sx={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px',
                        marginTop: '14px',
                        flexWrap: 'wrap',
                    }}
                >
                    <Button onClick={() => dispatch(closeTour())}>
                        Beenden
                    </Button>
                    <Box
                        sx={{
                            flex: 1,
                            display: 'flex',
                            justifyContent: 'center',
                            gap: '6px',
                            alignItems: 'center',
                        }}
                        aria-hidden="true"
                    >
                        {steps.map((_, i) => (
                            <Box
                                key={i}
                                sx={{
                                    width: i === index ? 18 : 7,
                                    height: 7,
                                    borderRadius: '4px',
                                    background: (theme) =>
                                        i <= index
                                            ? theme.palette.primary.main
                                            : theme.palette.primary.light,
                                    opacity: i <= index ? 1 : 0.35,
                                }}
                            />
                        ))}
                    </Box>
                    {index > 0 && (
                        <Button
                            variant="outlined"
                            onClick={() => dispatch(setTourStep(index - 1))}
                        >
                            Zurück
                        </Button>
                    )}
                    <Button variant="contained" data-next onClick={goNext}>
                        {index < steps.length - 1 ? 'Weiter' : 'Fertig'}
                    </Button>
                </Box>
            </Paper>
        </>
    );
};

const Check = ({ children }) => (
    <Box sx={{ display: 'flex', gap: '10px', margin: '8px 0' }}>
        <Box
            sx={{
                display: 'flex',
                flexShrink: 0,
                marginTop: '2px',
                color: (theme) => theme.palette.primary.main,
            }}
        >
            <Icon path={mdiCheck} size={0.8} />
        </Box>
        <Typography component="span">{children}</Typography>
    </Box>
);

const border = (theme) => `4px solid ${theme.palette.primary.main}`;

const DemoTour = () => {
    const dispatch = useDispatch();
    const navigate = useNavigate();

    const demo = useSelector((state) => state.auth.demo);
    const { mode, step } = useSelector((state) => state.tour);

    // the tour only exists in the demo
    useEffect(() => {
        if (!demo && mode) dispatch(closeTour());
    }, [demo, mode, dispatch]);

    if (!demo) return null;

    return (
        <>
            <Dialog
                open={mode === 'welcome'}
                onClose={() => dispatch(closeTour())}
                closeIcon={false}
                fullWidth
                maxWidth="sm"
                sxTitle={{ border, borderBottom: 'none' }}
                title={
                    <Box sx={{ display: 'flex', alignItems: 'center' }}>
                        <Box
                            sx={{
                                display: 'flex',
                                marginRight: '8px',
                                color: (theme) => theme.palette.primary.main,
                            }}
                        >
                            <Icon path={mdiInformationOutline} size={1.1} />
                        </Box>
                        Willkommen in der Demo
                    </Box>
                }
                sxContent={{ border, borderTop: 'none', borderBottom: 'none' }}
                content={
                    <>
                        <Check>
                            Du siehst ein Haushaltsbuch mit{' '}
                            <b>einem Jahr Beispieldaten</b> eines
                            Single-Haushalts.
                        </Check>
                        <Check>
                            Alles lässt sich ausprobieren: filtern, Umsätze
                            anlegen oder löschen.
                        </Check>
                        <Check>
                            <b>Nichts wird gespeichert.</b> Beim Beenden oder
                            Neuladen der Demo ist alles wieder wie am Anfang.
                        </Check>
                    </>
                }
                actions={
                    <>
                        {/* <Button onClick={() => dispatch(hideTourWelcome())}>
                            Nicht mehr zeigen
                        </Button> */}
                        <Box sx={{ flex: 1 }} />
                        <Button
                            variant="contained"
                            onClick={() => dispatch(closeTour())}
                        >
                            Selbst erkunden
                        </Button>
                        {/* <Button
                            variant="contained"
                            onClick={() => dispatch(startTour())}
                        >
                            Rundgang starten
                        </Button> */}
                    </>
                }
                sxActions={{ border, borderTop: 'none', flexWrap: 'wrap' }}
            />
            <Dialog
                open={mode === 'end'}
                onClose={() => dispatch(closeTour())}
                closeIcon={false}
                fullWidth
                maxWidth="sm"
                sxTitle={{ border, borderBottom: 'none' }}
                title="Das war der Rundgang"
                sxContent={{ border, borderTop: 'none', borderBottom: 'none' }}
                content={
                    <>
                        <Typography sx={{ marginBottom: 1.5 }}>
                            Du kannst die Demo weiter frei erkunden. Alles
                            bleibt unverändert, bis du die Demo beendest.
                        </Typography>
                        <Typography>
                            <b>Lust auf ein eigenes Haushaltsbuch?</b> Melde
                            dich mit Dropbox, Filen oder einem lokalen Ordner
                            an. Deine Daten bleiben bei dir.
                        </Typography>
                    </>
                }
                actions={
                    <>
                        <Button
                            variant="outlined"
                            onClick={() => dispatch(closeTour())}
                        >
                            Weiter erkunden
                        </Button>
                        <Button
                            variant="contained"
                            onClick={() => {
                                dispatch(closeTour());
                                dispatch(logout());
                                navigate('/');
                            }}
                        >
                            Zur Anmeldung
                        </Button>
                    </>
                }
                sxActions={{ border, borderTop: 'none' }}
            />
            {mode === 'steps' && step < steps.length && <Step index={step} />}
        </>
    );
};

export default DemoTour;
