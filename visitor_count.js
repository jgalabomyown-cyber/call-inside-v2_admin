// visitor_count.js

// --- Supabase Setup ---
// Replace with your actual Supabase URL and ANON Key
const SUPABASE_URL = 'https://uisufphirmpzvvgchgxi.supabase.co'; 
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InVpc3VmcGhpcm1wenZ2Z2NoZ3hpIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjI1MTM3MTQsImV4cCI6MjA3ODA4OTcxNH0.qTVdoOHiTO29hDnNOQ0niPInbrXEQhJmTZ7moJ4rFmU';

// IMPORTANT: Ensure the 'supabase' object is available globally (usually from a <script> tag 
// in your HTML that loads the Supabase library).
const { createClient } = supabase;
const _supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// --- Configuration & DOM Elements ---
const TABLE_NAME = 'is_started';
// This is the DOM element where the final count will be displayed.
// Use the dedicated visitor count span in the HTML instead of the error-area.
const totalVisitorDisplay = document.getElementById('visitor-count'); 

async function getTotalVisitorCount() {
    if (totalVisitorDisplay) {
        totalVisitorDisplay.textContent = 'Counting visitors...';
    }

    const { count, error } = await _supabase
        .from(TABLE_NAME)
        .select(`*`, { count: 'exact', head: true }); 
    if (error) {
        console.error('Count Fetch Error:', error);
        if (totalVisitorDisplay) {
            totalVisitorDisplay.textContent = `Error getting visitor count: ${error.message}`;
            totalVisitorDisplay.style.color = 'red'; // Optional: highlight the error
        }
        return;
    }

    // 4. Display the result
    const totalVisitors = count || 0;
    if (totalVisitorDisplay) {
        totalVisitorDisplay.textContent = `Total Visitor Count: ${totalVisitors}`;
        totalVisitorDisplay.style.color = 'green'; // Optional: highlight the success
    }

    console.log(`Total Visitors: ${totalVisitors}`);
}


// --- Execute the function when the page is fully loaded ---
document.addEventListener('DOMContentLoaded', getTotalVisitorCount);
