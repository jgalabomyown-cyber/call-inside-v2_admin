
const SUPABASE_URL = 'https://uisufphirmpzvvgchgxi.supabase.co'; 
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InVpc3VmcGhpcm1wenZ2Z2NoZ3hpIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjI1MTM3MTQsImV4cCI6MjA3ODA4OTcxNH0.qTVdoOHiTO29hDnNOQ0niPInbrXEQhJmTZ7moJ4rFmU';

const { createClient } = supabase;
const _supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

const TABLE_NAME = 'is_started'; // <-- Specify the table you want to display
const dataTable = document.getElementById('data-table');
const tableBody = dataTable.querySelector('tbody');
const tableHead = dataTable.querySelector('thead');
const errorMessage = document.getElementById('error-message');

async function loadDataGrid() {
    tableBody.innerHTML = `<tr><td colspan="99" class="loading-message">Fetching data from Supabase...</td></tr>`;
    errorMessage.textContent = '';

    const { data, error } = await _supabase
        .from(TABLE_NAME)
        .select('*')
        .order('started_id', { ascending: false });

    if (error) {
        console.error('Data Fetch Error:', error);
        errorMessage.textContent = `Error: ${error.message}. Check RLS policy or connection.`;
        tableBody.innerHTML = `<tr><td colspan="99" class="error-text">Failed to load data.</td></tr>`;
        return;
    }

    if (!data || data.length === 0) {
        tableBody.innerHTML = `<tr><td colspan="99" class="empty-message">No data found in the ${TABLE_NAME} table.</td></tr>`;
        return;
    }

    renderTable(data);
}


/**
 * Renders the table headers and rows based on the fetched data.
 * @param {Array} data - The array of objects (rows) from Supabase.
 */
function renderTable(data) {

    const columns = Object.keys(data[0]);

    const headerRow = document.createElement('tr');
    headerRow.innerHTML = columns
        .map(col => `<th>${formatColumnName(col)}</th>`)
        .join('');
    tableHead.innerHTML = '';
    tableHead.appendChild(headerRow);

    const bodyHTML = data
        .map(row => {
            const cells = columns
                .map(col => `<td>${formatCellValue(row[col])}</td>`)
                .join('');
            return `<tr>${cells}</tr>`;
        })
        .join('');

    tableBody.innerHTML = bodyHTML;
}

function formatColumnName(name) {
    return name.replace(/_/g, ' ')
               .replace(/\b\w/g, l => l.toUpperCase());
}

function formatCellValue(value) {
    if (value === null) {
        return '—';
    }
    if (typeof value === 'string' && value.match(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}/)) {
        return new Date(value).toLocaleString();
    }
    return value;
}

const visitorCountElement = document.getElementById('visitor-count');

async function fetchVisitorCount() {
    if (!visitorCountElement) {
        console.error("Visitor count element not found.");
        return;
    }

    visitorCountElement.textContent = '...'; 

    const { count, error } = await _supabase
        .from(TABLE_NAME)
        .select('*', { count: 'exact', head: true });

    if (error) {
        console.error('Count Fetch Error:', error);
        visitorCountElement.textContent = 'Error';
        return;
    }

    if (count !== null) {
        visitorCountElement.textContent = count.toLocaleString(); // Use toLocaleString for number formatting
    } else {
        visitorCountElement.textContent = '0';
    }
}

// When the DOM is ready, load both the data grid and the visitor count.
document.addEventListener('DOMContentLoaded', () => {
    loadDataGrid();
    fetchVisitorCount();
});

