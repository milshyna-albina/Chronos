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

export const NOTIFICATION_LABELS = {
    none: 'None',
    email: 'Email',
    'in-app': 'In-App',
    both: 'Both'
};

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

export const formatDateTime = (dateStr) => {
    return new Date(dateStr).toLocaleString('en-GB', {
        weekday: 'short',
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        hour12: false
    })
}

export const formatDate = (dateStr) => {
    return new Date(dateStr).toLocaleDateString('en-GB', {
        weekday: 'short',
        day: 'numeric',
        month: 'short',
        year: 'numeric'
    });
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

export const formatRecurrenceText = (recurrence) => {
    if (!recurrence || recurrence.frequency === 'none') {
        return 'Does not repeat';
    }

    const { frequency, interval = 1, daysOfWeek = [], until } = recurrence;
    const count = Math.max(1, Number(interval) || 1);

    const singleLabels = {
        daily: 'Daily',
        weekly: 'Weekly',
        monthly: 'Monthly',
        yearly: 'Yearly'
    };

    const pluralUnits = {
        daily: 'days',
        weekly: 'weeks',
        monthly: 'months',
        yearly: 'years'
    };

    let text = count === 1 ? (singleLabels[frequency] || frequency) : `Every ${count} ${pluralUnits[frequency] || ''}`;

    if (frequency === 'weekly' && daysOfWeek.length > 0) {
        const orderedDays = WEEK_DAYS
            .filter(day => daysOfWeek.includes(day.value))
            .map(day => day.label);
        if (orderedDays.length > 0) {
            text += ` on ${orderedDays.join(', ')}`;
        }
    }

    if (until) {
        const untilStr = new Date(until).toLocaleDateString('uk-UA', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric'
        });
        text += ` (until ${untilStr})`;
    }

    return text;
};