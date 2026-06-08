    function calculations(row) {
    const adsWkCell = row.cells[1];
    const rateCell = row.cells[10];
    const costCell = row.cells[12];
    
    let totalAds = 0;
    // Monday (index 2) through Sunday (index 8)
    for (let i = 3; i <= 9; i++) {
        const value = parseFloat(row.cells[i].innerText) || 0;
        totalAds += value;
    }
    
    adsWkCell.innerText = totalAds;
    // Get the raw rate value (removing $ if it's already there)
    let rateValue = parseFloat(rateCell.innerText.replace(/[$,]/g, "")) || 0;
    
    let totalCost = totalAds * rateValue;
    
    // Update the cost cell display
    costCell.innerText = "$" + totalCost.toFixed(2);
    
    grandTotal(); 
} 
function grandTotal() {
    const rows = document.querySelectorAll("#schedule-table tbody tr");
    
    let totals = {
        adsWk: 0,
        mon: 0, tue: 0, wed: 0, thu: 0, fri: 0, sat: 0, sun: 0,
        cost: 0
    };
    rows.forEach(row => {
        // Helper to get numbers from specific cells
        const getVal = (index) => parseFloat(row.cells[index].innerText.replace(/[$,]/g, "")) || 0;
        totals.adsWk += getVal(1);
        totals.mon   += getVal(3);
        totals.tue   += getVal(4);
        totals.wed   += getVal(5);
        totals.thu   += getVal(6);
        totals.fri   += getVal(7);
        totals.sat   += getVal(8);
        totals.sun   += getVal(9);
        totals.cost  += getVal(12);
    });
    // Update the UI
    document.getElementById("total-ads-wk").innerText = totals.adsWk;
    document.getElementById("total-mon").innerText = totals.mon;
    document.getElementById("total-tue").innerText = totals.tue;
    document.getElementById("total-wed").innerText = totals.wed;
    document.getElementById("total-thu").innerText = totals.thu;
    document.getElementById("total-fri").innerText = totals.fri;
    document.getElementById("total-sat").innerText = totals.sat;
    document.getElementById("total-sun").innerText = totals.sun;
    document.getElementById("grand-total-display").innerText = "$" + totals.cost.toFixed(2);
}
 
function updateMonthlyYearlyTotals() {
    const monthlyTotal = weeklyTotal * 4;
    const yearlyTotal = weeklyTotal * 52;
    document.getElementById("monthly-total-summary").innerText = "$" + monthlyTotal.toFixed(2);
    document.getElementById("yearly-total-summary").innerText = "$" + yearlyTotal.toFixed(2);
}
    
    const table = document.getElementById("schedule-table");
    table.addEventListener("input", function(event){
        const row = event.target.closest("tr");
        calculations(row);
        updateMonthlyYearlyTotals();
        
    });
    
    table.addEventListener("focusout", function (event) {
    // Check if the element lost focus was a Rate cell
    if (event.target.classList.contains("rate")) {
        let value = parseFloat(event.target.innerText.replace(/[$,]/g, "")) || 0;
        event.target.innerText = "$" + value.toFixed(2);
    }
});


// Select week on the calender
document.addEventListener("DOMContentLoaded", function () {

    let startWeek = null;
    let endWeek = null;

    const fp = flatpickr("#date", {
        dateFormat: "Y-m-d",
        locale: { firstDayOfWeek: 1 },

        closeOnSelect: false,

        onChange: function(selectedDates) {

            if (!selectedDates.length) return;

            const week = getWeek(selectedDates[0]);

            // FIRST CLICK = start
            if (!startWeek || (startWeek && endWeek)) {
                startWeek = week.monday;
                endWeek = null;
            }
            // SECOND CLICK = end
            else {
                endWeek = week.sunday;
            }

            if (startWeek && endWeek) {

                if (startWeek > endWeek) {
                    [startWeek, endWeek] = [endWeek, startWeek];
                }

                paintRange(startWeek, endWeek);
                updateLabel(startWeek, endWeek);
                fp.close();

            } else {
                paintWeek(week);
                updateLabel(week.monday, week.sunday);
            }
        }
    });

    function getWeek(date) {

        let d = new Date(date);
        let day = d.getDay();
        if (day === 0) day = 7;

        const monday = new Date(d);
        monday.setDate(d.getDate() - day + 1);

        const sunday = new Date(monday);
        sunday.setDate(monday.getDate() + 6);

        return { monday, sunday };
    }

    function paintWeek(week) {
        paintRange(week.monday, week.sunday);
    }

    function paintRange(start, end) {

        clear();

        fp.calendarContainer.querySelectorAll(".flatpickr-day").forEach(el => {
            const d = el.dateObj;
            if (!d) return;

            if (d >= start && d <= end) {
                el.style.background = "blue";
                el.style.color = "white";
                el.style.borderColor = "blue";
            }
        });
    }

    function clear() {
        fp.calendarContainer.querySelectorAll(".flatpickr-day").forEach(el => {
            el.style.background = "";
            el.style.color = "";
            el.style.borderColor = "";
        });
    }

    function updateLabel(start, end) {
        document.getElementById("week-range-label").textContent =
            `${start.toLocaleDateString()} → ${end.toLocaleDateString()}`;
            updateSchedulerTitle();/*Bria added this line to keep title updated with new week selection */

    }

});


// Daypart button

    function addDayPart() {
    // Get the table body where rows are stored
    const tbody = document.querySelector("tbody");
    
    // Select the last row to use as a template
    const lastRow = tbody.querySelector("tr:last-child");
    
    // Clone the row (true means clone all child elements/cells)
    const newRow = lastRow.cloneNode(true);

    // Clear text from the editable cells in the new row
    const editableCells = newRow.querySelectorAll('[contenteditable="true"]');
    editableCells.forEach(cell => {
        cell.innerText = ""; 
    });

    // Reset the calculated fields (ads, cost, etc.)
    const adsCell = newRow.querySelector(".ads");
    const costCell = newRow.querySelector(".cost");
    if (adsCell) adsCell.innerText = "0";
    if (costCell) costCell.innerText = "$0.00";

    // Append the new row to the table
    tbody.appendChild(newRow);
}
    // Run the function when the page loads
    window.onload = updateCalendarHeaders;
    
    
function removeDayPart(button) {

    const row = button.closest("tr");

    row.remove();

    grandTotal();
    updateMonthlyYearlyTotals();
}