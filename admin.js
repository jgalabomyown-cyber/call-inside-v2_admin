// --- Supabase Setup ---
// Replace with your actual Supabase URL and ANON Key
const SUPABASE_URL = 'https://uisufphirmpzvvgchgxi.supabase.co'; 
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InVpc3VmcGhpcm1wenZ2Z2NoZ3hpIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjI1MTM3MTQsImV4cCI6MjA3ODA4OTcxNH0.qTVdoOHiTO29hDnNOQ0niPInbrXEQhJmTZ7moJ4rFmU';

// Initialize the Supabase client
const { createClient } = supabase;
const _supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// --- DOM Elements ---
const TABLE_NAME = 'is_started'; // <-- Specify the table you want to display
const dataTable = document.getElementById('data-table');
const tableBody = dataTable.querySelector('tbody');
const tableHead = dataTable.querySelector('thead');
const errorMessage = document.getElementById('error-message');

/**
 * Fetches data from the specified Supabase table and renders it.
 */
async function loadDataGrid() {
    // 1. Clear previous state
    tableBody.innerHTML = `<tr><td colspan="99" class="loading-message">Fetching data from Supabase...</td></tr>`;
    errorMessage.textContent = '';
    
    // 2. Fetch the data
    const { data, error } = await _supabase
        .from(TABLE_NAME)
        .select('*') // Selects all columns
        .order('started_id', { ascending: false }); // Order by the ID, showing newest first

    // 3. Handle errors
    if (error) {
        console.error('Data Fetch Error:', error);
        errorMessage.textContent = `Error: ${error.message}. Check RLS policy or connection.`;
        tableBody.innerHTML = `<tr><td colspan="99" class="error-text">Failed to load data.</td></tr>`;
        return;
    }

    // 4. Handle no data found
    if (!data || data.length === 0) {
        tableBody.innerHTML = `<tr><td colspan="99" class="empty-message">No data found in the ${TABLE_NAME} table.</td></tr>`;
        return;
    }

    // 5. Render the table
    renderTable(data);
}


/**
 * Renders the table headers and rows based on the fetched data.
 * @param {Array} data - The array of objects (rows) from Supabase.
 */
function renderTable(data) {
    // Get all unique column names (keys) from the first row
    const columns = Object.keys(data[0]);

    // A. Render the Header (<thead>)
    const headerRow = document.createElement('tr');
    headerRow.innerHTML = columns
        .map(col => `<th>${formatColumnName(col)}</th>`)
        .join('');
    tableHead.innerHTML = '';
    tableHead.appendChild(headerRow);

    // B. Render the Body (<tbody>)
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

/**
 * Utility function to clean up column names for display (e.g., started_id -> Started ID)
 */
function formatColumnName(name) {
    return name.replace(/_/g, ' ')
               .replace(/\b\w/g, l => l.toUpperCase()); // Capitalize first letter of each word
}

/**
 * Utility function to format cell values (e.g., null, dates)
 */
function formatCellValue(value) {
    if (value === null) {
        return '—'; // Use an em dash for null values
    }
    // Simple check to format timestamp columns more nicely
    if (typeof value === 'string' && value.match(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}/)) {
        return new Date(value).toLocaleString();
    }
    return value;
}


// --- Execute the data load when the script runs ---
document.addEventListener('DOMContentLoaded', loadDataGrid);