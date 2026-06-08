// ─────────────────────────────────────────────
//  STATE
// ─────────────────────────────────────────────
let selectedWeeks   = [];
let scheduleCount   = 0;
let currentMonthStart;

// ─────────────────────────────────────────────
//  HELPERS
// ─────────────────────────────────────────────
function getMondayOfWeek(date) {
    const d = new Date(date);
    const day = d.getDay();
    const diff = (day === 0) ? -6 : 1 - day;
    d.setDate(d.getDate() + diff);
    d.setHours(0, 0, 0, 0);
    return d;
}

function getSundayOfWeek(monday) {
    const d = new Date(monday);
    d.setDate(d.getDate() + 6);
    return d;
}

function fmt(date) {
    return date.toLocaleDateString('en-US', { month: 'numeric', day: 'numeric', year: 'numeric' });
}

function fmtShort(date) {
    return date.toLocaleDateString('en-US', { month: 'numeric', day: 'numeric' });
}

function weekKey(monday) {
    return monday.toISOString().split('T')[0];
}

function isSameDay(a, b) {
    return a.getFullYear() === b.getFullYear() &&
           a.getMonth()    === b.getMonth()    &&
           a.getDate()     === b.getDate();
}

// ─────────────────────────────────────────────
//  BUILD CALENDAR
// ─────────────────────────────────────────────
function buildCalendar() {
    const grid = document.getElementById('calendar-grid');
    grid.innerHTML = '';

    const year  = currentMonthStart.getFullYear();
    const month = currentMonthStart.getMonth();
    const today = new Date();

    // Header row
    const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    const headerRow = document.createElement('div');
    headerRow.className = 'cal-header-row';
    days.forEach(d => {
        const cell = document.createElement('div');
        cell.className = 'cal-header-cell';
        cell.textContent = d;
        headerRow.appendChild(cell);
    });
    grid.appendChild(headerRow);

    // Week rows
    const firstOfMonth = new Date(year, month, 1);
    const lastOfMonth  = new Date(year, month + 1, 0);
    let cursor = getMondayOfWeek(firstOfMonth);

    while (cursor <= lastOfMonth) {
        const monday = new Date(cursor);
        const sunday = getSundayOfWeek(monday);
        const key    = weekKey(monday);
        const isSelected = selectedWeeks.some(w => weekKey(w.monday) === key);

        const weekRow = document.createElement('div');
        weekRow.className = 'cal-week-row' + (isSelected ? ' selected' : '');
        weekRow.dataset.weekKey = key;

        for (let i = 0; i < 7; i++) {
            const dayDate = new Date(monday);
            dayDate.setDate(monday.getDate() + i);

            const cell = document.createElement('div');
            cell.className = 'cal-day-cell';

            if (dayDate.getMonth() !== month) cell.classList.add('other-month');
            if (isSameDay(dayDate, today))    cell.classList.add('today');

            cell.innerHTML = `<span class="day-num">${dayDate.getDate()}</span>`;
            weekRow.appendChild(cell);
        }

        // Simple single click only — no hover glow, no shift/ctrl (TODO: add later)
        weekRow.addEventListener('click', () => handleWeekClick(monday, sunday, key, weekRow));

        grid.appendChild(weekRow);
        cursor.setDate(cursor.getDate() + 7);
    }

    updateMonthLabel();
    updateSelectionSummary();
}

// ─────────────────────────────────────────────
//  WEEK CLICK — simple toggle only for now
//  TODO: add shift+click range select
//  TODO: add ctrl+click for non-consecutive
// ─────────────────────────────────────────────
function handleWeekClick(monday, sunday, key, weekRow) {
    const alreadySelected = selectedWeeks.some(w => weekKey(w.monday) === key);

    if (alreadySelected) {
        // Deselect
        selectedWeeks = selectedWeeks.filter(w => weekKey(w.monday) !== key);
        weekRow.classList.remove('selected');
    } else {
        // Select and add to list
        selectedWeeks.push({ monday, sunday });
        weekRow.classList.add('selected');
        selectedWeeks.sort((a, b) => a.monday - b.monday);
    }

    updateSelectionSummary();
}

// ─────────────────────────────────────────────
//  MONTH NAV + CLEAR
// ─────────────────────────────────────────────
document.getElementById('btn-prev-month').addEventListener('click', () => {
    currentMonthStart.setMonth(currentMonthStart.getMonth() - 1);
    buildCalendar();
});
document.getElementById('btn-next-month').addEventListener('click', () => {
    currentMonthStart.setMonth(currentMonthStart.getMonth() + 1);
    buildCalendar();
});
document.getElementById('btn-clear-weeks').addEventListener('click', () => {
    selectedWeeks = [];
    document.querySelectorAll('.cal-week-row').forEach(r => r.classList.remove('selected'));
    updateSelectionSummary();
});

function updateMonthLabel() {
    document.getElementById('month-year-label').textContent =
        currentMonthStart.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
}

function updateSelectionSummary() {
    const countLabel = document.getElementById('selected-count-label');
    const clearBtn   = document.getElementById('btn-clear-weeks');
    const addBtn     = document.getElementById('btn-add-schedule');
    const n = selectedWeeks.length;

    if (n === 0) {
        countLabel.textContent = 'No weeks selected';
        clearBtn.style.display = 'none';
        addBtn.disabled = true;
    } else {
        // TODO: clicking this label should show a popup of the selected week dates
        countLabel.textContent = `${n} week${n > 1 ? 's' : ''} selected`;
        clearBtn.style.display = 'inline-block';
        addBtn.disabled = false;
    }
}

// ─────────────────────────────────────────────
//  ADD SCHEDULE
// ─────────────────────────────────────────────
document.getElementById('btn-add-schedule').addEventListener('click', () => {
    if (selectedWeeks.length === 0) return;
    createSchedule([...selectedWeeks]);
    selectedWeeks = [];
    document.querySelectorAll('.cal-week-row').forEach(r => r.classList.remove('selected'));
    updateSelectionSummary();
});

function createSchedule(weeks) {
    scheduleCount++;
    const n = weeks.length;

    // Simple header text — no popup tooltip yet (TODO: add later)
    const headerTitle = `${n} Week${n > 1 ? 's' : ''} Selected`;

    const wrapper = document.createElement('section');
    wrapper.className = 'schedule-block';
    wrapper.id = `schedule-${scheduleCount}`;

    wrapper.innerHTML = `
        <div class="schedule-title-row">
            <h3 class="schedule-week-label">
                <button class="weeks-summary-btn">${headerTitle} &#9432;</button>
                <div class="weeks-popup" style="display:none;">
                    <strong>Selected Weeks:</strong>
                    <ul>${weeks.map(w => `<li>${fmt(w.monday)} – ${fmt(w.sunday)}</li>`).join('')}</ul>
                </div>
            </h3>
            <button class="btn-delete-schedule">&#10005; Remove Schedule</button>
        </div>

        <table border="1" class="schedule-table">
            <thead>
                <tr>
                    <th>
                        <div class="daypart-column">
                            <span>Day Part</span>
                            <button class="daypart-add-btn" type="button">Add New Daypart</button>
                        </div>
                    </th>
                    <th>Ads/Wk</th>
                    <th>Duration</th>
                    <th>Monday</th>
                    <th>Tuesday</th>
                    <th>Wednesday</th>
                    <th>Thursday</th>
                    <th>Friday</th>
                    <th>Saturday</th>
                    <th>Sunday</th>
                    <th>Rate</th>
                    <th>Cost</th>
                    <th></th>
                </tr>
            </thead>
            <tbody>${defaultRows()}</tbody>
            <tfoot>
                <tr style="font-weight:bold;">
                    <td>Grand Total</td>
                    <td class="total-ads-wk">0</td>
                    <td></td>
                    <td class="total-mon">0</td>
                    <td class="total-tue">0</td>
                    <td class="total-wed">0</td>
                    <td class="total-thu">0</td>
                    <td class="total-fri">0</td>
                    <td class="total-sat">0</td>
                    <td class="total-sun">0</td>
                    <td></td>
                    <td class="grand-total-display">$0.00</td>
                </tr>
            </tfoot>
        </table>

    `;

    document.getElementById('schedules-container').appendChild(wrapper);
    attachScheduleEvents(wrapper, weeks);
    wrapper.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function defaultRows() {
    const dayparts = [
        'Mornings (7am–10am)',
        'Middays (10am–3pm)',
        'Afternoons (3pm–6:30pm)',
        'Sa–Su (9am–2pm)',
        'M–Su (12am–12pm Bonus)'
    ];
    return dayparts.map(dp => buildRowHTML(dp)).join('');
}

function buildRowHTML(label = '') {
    return `
        <tr>
            <td contenteditable="true">${label}</td>
            <td class="ads" contenteditable="false">0</td>
            <td>
                <select name="duration">
                    <option value="15">:15</option>
                    <option value="30">:30</option>
                    <option value="45">:45</option>
                    <option value="60">:60</option>
                </select>
            </td>
            <td contenteditable="true"></td>
            <td contenteditable="true"></td>
            <td contenteditable="true"></td>
            <td contenteditable="true"></td>
            <td contenteditable="true"></td>
            <td contenteditable="true"></td>
            <td contenteditable="true"></td>
            <td class="rate" contenteditable="true"></td>
            <td class="cost" contenteditable="false">$0.00</td>
            <td><button class="btn-remove-row">✕</button></td>
        </tr>
    `;
}

// ─────────────────────────────────────────────
//  SCHEDULE EVENTS
// ─────────────────────────────────────────────
function attachScheduleEvents(wrapper, weeks) {
    const table = wrapper.querySelector('.schedule-table');

    table.addEventListener('click', function (e) {
        if (e.target.classList.contains('btn-remove-row')) {
            const row = e.target.closest('tr');
            if (row) {
                row.remove();
                calcGrandTotal(wrapper);
            }
        }
    });

    table.addEventListener('input', function (e) {
        const row = e.target.closest('tr');
        if (row && row.closest('tbody')) {
            calcRow(row);
            calcGrandTotal(wrapper);
        }
    });

    table.addEventListener('focusout', function (e) {
        if (e.target.classList.contains('rate')) {
            let val = parseFloat(e.target.innerText.replace(/[$,]/g, '')) || 0;
            e.target.innerText = '$' + val.toFixed(2);
            const row = e.target.closest('tr');
            if (row) calcRow(row);
            calcGrandTotal(wrapper);
        }
    });

    wrapper.querySelector('.daypart-add-btn').addEventListener('click', () => {
        table.querySelector('tbody').insertAdjacentHTML('beforeend', buildRowHTML());
        calcGrandTotal(wrapper);
    });

    wrapper.querySelector('.btn-delete-schedule').addEventListener('click', () => {
        if (confirm('Remove this schedule?')) {
            wrapper.remove();
            calcYearlyTotal();
        }
    });

    const popupBtn = wrapper.querySelector('.weeks-summary-btn');
    const popup    = wrapper.querySelector('.weeks-popup');
    popupBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        const isOpen = popup.style.display !== 'none';
        document.querySelectorAll('.weeks-popup').forEach(p => p.style.display = 'none');
        popup.style.display = isOpen ? 'none' : 'block';
    });
    document.addEventListener('click', () => { popup.style.display = 'none'; });
}

// ─────────────────────────────────────────────
//  CALCULATIONS
// ─────────────────────────────────────────────
function calcRow(row) {
    let totalAds = 0;
    for (let i = 3; i <= 9; i++) totalAds += parseFloat(row.cells[i].innerText) || 0;
    row.cells[1].innerText = totalAds;

    const rate = parseFloat(row.cells[10].innerText.replace(/[$,]/g, '')) || 0;
    row.cells[11].innerText = '$' + (totalAds * rate).toFixed(2);
}

function calcGrandTotal(wrapper) {
    const rows = wrapper.querySelectorAll('.schedule-table tbody tr');
    let t = { adsWk:0, mon:0, tue:0, wed:0, thu:0, fri:0, sat:0, sun:0, cost:0 };

    rows.forEach(row => {
        const g = i => parseFloat(row.cells[i].innerText.replace(/[$,]/g, '')) || 0;
        t.adsWk += g(1);
        t.mon += g(3); t.tue += g(4); t.wed += g(5); t.thu += g(6);
        t.fri += g(7); t.sat += g(8); t.sun += g(9); t.cost += g(11);
    });

    wrapper.querySelector('.total-ads-wk').innerText         = t.adsWk;
    wrapper.querySelector('.total-mon').innerText             = t.mon;
    wrapper.querySelector('.total-tue').innerText             = t.tue;
    wrapper.querySelector('.total-wed').innerText             = t.wed;
    wrapper.querySelector('.total-thu').innerText             = t.thu;
    wrapper.querySelector('.total-fri').innerText             = t.fri;
    wrapper.querySelector('.total-sat').innerText             = t.sat;
    wrapper.querySelector('.total-sun').innerText             = t.sun;
    wrapper.querySelector('.grand-total-display').innerText   = '$' + t.cost.toFixed(2);

    calcYearlyTotal();
}

// Sums every schedule's grand total and updates the nav bar yearly total
function calcYearlyTotal() {
    let total = 0;
    document.querySelectorAll('.grand-total-display').forEach(el => {
        total += parseFloat(el.innerText.replace(/[$,]/g, '')) || 0;
    });
    document.getElementById('yearly-total').innerText = '$' + total.toFixed(2);
}

// ─────────────────────────────────────────────
//  INIT
// ─────────────────────────────────────────────
window.addEventListener('DOMContentLoaded', () => {
    const today = new Date();
    currentMonthStart = new Date(today.getFullYear(), today.getMonth(), 1);
    buildCalendar();
});