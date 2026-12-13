// Helper functions for the average display in the dashboard.

const intervalIndex = (zeitstempel, interval) => {
    const datum = new Date(zeitstempel);
    switch (interval) {
        case 'Jahr':
            return datum.getFullYear();
        case 'Quartal':
            return datum.getFullYear() * 4 + Math.floor(datum.getMonth() / 3);
        default:
            return datum.getFullYear() * 12 + datum.getMonth();
    }
};

// Number of intervals (months, quarters or years) in the chosen period.
// Intervals without transactions count too (average = total / count). If the
// end of the period lies after the last existing transaction (e.g. current year
// with interval "Monat"), intervals that have not started yet are not
// counted. At least 1.
export const countIntervals = (range, interval, lastTimestamp) => {
    if (!range || range.length !== 2) return 1;
    let end = range[1];
    if (Number.isFinite(lastTimestamp) && lastTimestamp < end) {
        end = Math.max(lastTimestamp, range[0]);
    }
    return Math.max(
        1,
        intervalIndex(end, interval) - intervalIndex(range[0], interval) + 1,
    );
};

export const average = (total, intervalCount) =>
    intervalCount > 0 ? total / intervalCount : 0;

export const intervalName = (interval) =>
    interval === 'Quartal' ? 'Quartal' : interval === 'Jahr' ? 'Jahr' : 'Monat';
