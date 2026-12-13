import { useSelector } from 'react-redux';

import { countIntervals } from './average';

// Returns whether the average display is active, the chosen interval type
// (month, quarter, year) and the number of intervals in the chosen period.
const useAverage = () => {
    const active = useSelector((state) => state.filter.average);
    const { range, interval } = useSelector((state) => state.filter.time);
    const lastTimestamp = useSelector((state) => {
        const umsatz = state.dataframe.original.umsatz;
        return active && umsatz && umsatz.count() > 0
            ? umsatz.stat.max('Zeitstempel')
            : NaN;
    });
    return {
        active,
        interval,
        intervalCount: active
            ? countIntervals(range, interval, lastTimestamp)
            : 1,
    };
};

export default useAverage;
