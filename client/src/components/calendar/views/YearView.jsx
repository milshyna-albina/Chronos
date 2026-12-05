import '../../../styles/calendar/views/year.css';

function YearView({ monthNames, dayNames, getYear, onMonthSelect }) {
    const today = new Date();
    const isCurrentYear = today.getFullYear() === getYear;
    const currentMonth = today.getMonth();
    const currentDay = today.getDate();

    const renderMiniMonth = (monthIndex) => {
        const daysInMonth = new Date(getYear, monthIndex + 1, 0).getDate();
        const firstDay = new Date(getYear, monthIndex, 1).getDay();
        const startDay = firstDay === 0 ? 6 : firstDay - 1;
        const days = [];

        for (let i = 0; i < startDay; i++) {
            days.push(null);
        }

        for (let i = 1; i <= daysInMonth; i++) {
            days.push(i);
        }

        while (days.length < 42) {
            days.push(null);
        }

        const monthWeeks = [];
        for (let i = 0; i < 42; i += 7) {
            monthWeeks.push(days.slice(i, i + 7));
        }

        return (
            <div key={monthNames[monthIndex]} className="year-month-card">
                <div className="year-month-title" onClick={() => onMonthSelect(monthIndex)}>
                    {monthNames[monthIndex]}
                </div>

                <table className="year-month-table">
                    <thead>
                    <tr>
                        {dayNames.map(day => (
                            <th key={day} className="year-weekday-header">
                                {day.substring(0, 2)}
                            </th>
                        ))}
                    </tr>
                    </thead>
                    <tbody>
                    {monthWeeks.map((week, weekIndex) => (
                        <tr key={weekIndex}>
                            {week.map((day, dayIndex) => {
                                const isToday = isCurrentYear && currentMonth === monthIndex && day === currentDay;
                                return (
                                    <td key={dayIndex} className={`year-day-cell ${isToday ? 'year-day-today' : ''}`}>
                                        {day && <span className="year-day-number">{day}</span>}
                                    </td>
                                );
                            })}
                        </tr>
                    ))}
                    </tbody>
                </table>
            </div>
        );
    };

    return (
        <div className="year-grid">
            {monthNames.map((_, index) => renderMiniMonth(index))}
        </div>
    );
}

export default YearView;