export const MAX_SELECTED_TAGS = 5;

export const WEEK_DAYS = [
    { label: 'Mon', value: 1 },
    { label: 'Tue', value: 2 },
    { label: 'Wed', value: 3 },
    { label: 'Thu', value: 4 },
    { label: 'Fri', value: 5 },
    { label: 'Sat', value: 6 },
    { label: 'Sun', value: 0 }
];

export const formatYMD = (date) => {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
};

export const parseDateTime = (dateStr, timeStr) => {
    const [y, m, d] = dateStr.split('-');
    const [h, min] = timeStr.split(':');
    return new Date(y, m - 1, d, h, min);
};

export const getRepeatSummaryLabel = (frequency, interval) => {
    const count = Math.max(1, parseInt(interval, 10) || 1);
    const unitMap = {
        daily: count === 1 ? 'day' : 'days',
        weekly: count === 1 ? 'week' : 'weeks',
        monthly: count === 1 ? 'month' : 'months',
        yearly: count === 1 ? 'year' : 'years'
    };
    return `Every ${count} ${unitMap[frequency] || ''}`;
};