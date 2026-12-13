import Chart from 'chart.js/auto';
import { Chart as ReactChart } from 'react-chartjs-2';
import { TreemapController, TreemapElement } from 'chartjs-chart-treemap';

import { useSelector } from 'react-redux';
import generateColor from '../utils/color';
import useAverage from '../utils/useAverage';
import { useTheme } from '@mui/material';
import { useState } from 'react';

Chart.register(TreemapController, TreemapElement);

function AusgabenTreeMap({ print }) {
    const filterCategoryType = useSelector(
        (state) => state.filter.kategorieTyp,
    );
    const umsatzAusgabe = useSelector(
        (state) => state.dataframe.filtered.umsatz,
    )?.filter({ Art: 'Ausgabe' });
    const umsatzAusgabeCollection = umsatzAusgabe?.toCollection();

    const aggregated = umsatzAusgabe
        .sortBy(filterCategoryType, true)
        .groupBy(filterCategoryType)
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

    const [duration, setDuration] = useState(1000);

    return umsatzAusgabeCollection ? (
        umsatzAusgabeCollection.length > 0 ? (
            <ReactChart
                type="treemap"
                data={{
                    datasets: [
                        {
                            tree: aggregatedCollection.map((c, i) => {
                                return {
                                    label: c[filterCategoryType],
                                    data: c.Betrag,
                                    background: colors[i],
                                };
                            }),
                            backgroundColor(ctx) {
                                if (ctx.type !== 'data') {
                                    return 'transparent';
                                }
                                return ctx.raw._data.background;
                            },
                            key: 'data',
                            labels: {
                                display: true,
                                position: 'bottom',
                                align: 'left',
                                formatter: (ctx) => ctx.raw._data.label,
                            },
                            borderWidth: 0,
                            spacing: 1,
                            captions: {
                                display: false,
                            },
                            borderColor: !print
                                ? theme.palette.background.default
                                : '#fff',
                        },
                    ],
                }}
                options={{
                    maintainAspectRatio: false,
                    responsive: true,
                    animation: !print
                        ? {
                              duration: duration,
                              onComplete: (context) => {
                                  if (context.initial) setDuration(0);
                              },
                          }
                        : false,
                    plugins: {
                        title: {
                            display: false,
                            text: 'Ausgaben je Kategorie',
                            color: theme.palette.text.primary,
                        },
                        legend: {
                            display: false,
                        },
                        tooltip: {
                            enabled: true,
                            cornerRadius: 0,
                            callbacks: {
                                label: (ctx) => [
                                    ` ${(ctx.raw._data.data / sum)
                                        .toLocaleString('de-DE', {
                                            minimumFractionDigits: 2,
                                            maximumFractionDigits: 2,
                                            style: 'percent',
                                        })
                                        .replace('-', '- ')} bzw.`,
                                    ` ${active ? 'Ø ' : ''}${ctx.raw._data.data
                                        .toLocaleString('de-DE', {
                                            minimumFractionDigits: 2,
                                            maximumFractionDigits: 2,
                                            style: 'currency',
                                            currency: 'EUR',
                                        })
                                        .replace('-', '- ')}`,
                                ],
                                title: (ctx) => ctx[0].raw._data.label,
                            },
                        },
                    },
                }}
            />
        ) : (
            'keine Daten'
        )
    ) : null;
}

export default AusgabenTreeMap;
