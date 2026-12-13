import 'chart.js/auto';
import { Doughnut } from 'react-chartjs-2';

import { useSelector } from 'react-redux';
import generateColor from '../utils/color';
import useAverage from '../utils/useAverage';
import { useTheme } from '@mui/material';

function AusgabenPieChart({ print }) {
    const umsatzAusgabe = useSelector(
        (state) => state.dataframe.filtered.umsatz,
    )?.filter({ Art: 'Ausgabe' });
    const umsatzAusgabeCollection = umsatzAusgabe
        ?.filter(
            (row) =>
                row.get('Kategorie') !== 'nicht gelistet' ||
                (row.get('Kategorie') === 'nicht gelistet' &&
                    row.get('Betrag') !== 0),
        )
        .toCollection();

    const aggregated = umsatzAusgabe
        .groupBy('Typ')
        .aggregate((group) => group.stat.sum('Betrag'))
        .rename('aggregation', 'Betrag');
    // with the average active: amount per interval (month, quarter, year)
    const { active, intervalCount } = useAverage();
    const aggregatedCollection = aggregated?.toCollection().map((c) => ({
        ...c,
        Betrag: active ? c.Betrag / intervalCount : c.Betrag,
    }));
    const sum =
        Math.round(
            aggregatedCollection.reduce((s, c) => s + c.Betrag, 0) * 100,
        ) / 100;

    const theme = useTheme();
    const colors = generateColor(
        theme.palette.secondary.main,
        theme.palette.secondary.light,
        aggregatedCollection.length,
    );

    return umsatzAusgabeCollection ? (
        umsatzAusgabeCollection.length > 0 ? (
            <Doughnut
                data={{
                    labels: aggregatedCollection.map((c) => c.Typ),
                    datasets: [
                        {
                            data: aggregatedCollection.map((c) => c.Betrag),
                            backgroundColor: colors,
                            borderColor: !print
                                ? theme.palette.background.default
                                : '#fff',
                        },
                    ],
                }}
                options={{
                    rotation: -90,
                    circumference: 180,
                    maintainAspectRatio: false,
                    responsive: true,
                    animation: !print,
                    plugins: {
                        legend: {
                            position: 'top',
                            display: false,
                        },
                        tooltip: {
                            enabled: true,
                            cornerRadius: 0,
                            callbacks: {
                                label: (context) => [
                                    ` ${(context.raw / sum)
                                        .toLocaleString('de-DE', {
                                            minimumFractionDigits: 2,
                                            maximumFractionDigits: 2,
                                            style: 'percent',
                                        })
                                        .replace('-', '- ')} bzw.`,
                                    ` ${active ? 'Ø ' : ''}${context.raw
                                        .toLocaleString('de-DE', {
                                            minimumFractionDigits: 2,
                                            maximumFractionDigits: 2,
                                            style: 'currency',
                                            currency: 'EUR',
                                        })
                                        .replace('-', '- ')}`,
                                ],
                            },
                        },
                        title: {
                            display: false,
                            text: 'Ausgaben nach Typ',
                            color: theme.palette.text.primary,
                        },
                    },
                }}
            />
        ) : (
            'keine Daten'
        )
    ) : null;
}

export default AusgabenPieChart;
