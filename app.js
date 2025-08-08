// A list of all available tab names.
// Corrected 'customerstory' to 'customerstories' to match your file names.
const tabs = ['opportunity', 'dealreview', 'dealiq', 'businesscase', 'customerstories', 'oversight'];
let currentChart = null;

/**
 * Handles switching between Champion and Executive business cases.
 * @param {string} caseType - The type of business case to display ('champion' or 'executive').
 */
function switchCase(caseType) {
    const championCase = document.getElementById('case-champion');
    const executiveCase = document.getElementById('case-executive');
    const championBtn = document.getElementById('btn-champion');
    const executiveBtn = document.getElementById('btn-executive');

    // Ensure elements exist before trying to modify them
    if (championCase && executiveCase && championBtn && executiveBtn) {
        if (caseType === 'champion') {
            championCase.classList.remove('hidden');
            executiveCase.classList.add('hidden');
            championBtn.classList.add('active');
            executiveBtn.classList.remove('active');
        } else {
            championCase.classList.add('hidden');
            executiveCase.classList.remove('hidden');
            championBtn.classList.remove('active');
            executiveBtn.classList.add('active');
        }
    }
}

/**
 * Fetches and displays the content for a specific tab.
 * @param {string} tabName - The name of the tab to load.
 */
async function loadTabContent(tabName) {
    const mainContentPane = document.getElementById('main-content-pane');
    const explanationPane = document.getElementById('explanation-pane');

    mainContentPane.innerHTML = `<p class="text-gray-500">Loading...</p>`;
    explanationPane.innerHTML = `<p class="text-gray-500">Loading...</p>`;

    try {
        const panePath = `panes/${tabName}.html`;
        const explanationPath = `explanations/${tabName}.html`;

        console.log(`Attempting to fetch: ${panePath}`);
        const mainResponse = await fetch(panePath);
        if (mainResponse.ok) {
            mainContentPane.innerHTML = await mainResponse.text();
        } else {
            console.error(`Failed to load: ${panePath}. Status: ${mainResponse.status} ${mainResponse.statusText}`);
            mainContentPane.innerHTML = `<p class="text-red-600 font-semibold">Error: Could not load content. Check console.</p>`;
        }

        console.log(`Attempting to fetch: ${explanationPath}`);
        const explanationResponse = await fetch(explanationPath);
        if (explanationResponse.ok) {
            explanationPane.innerHTML = await explanationResponse.text();
        } else {
            console.error(`Failed to load: ${explanationPath}. Status: ${explanationResponse.status} ${explanationResponse.statusText}`);
            explanationPane.innerHTML = `<p class="text-red-600 font-semibold">Error: Could not load explanation. Check console.</p>`;
        }

        // Initialize tab-specific scripts after content is loaded
        if (tabName === 'oversight') {
            renderChart();
        }
        if (tabName === 'businesscase') {
            // Set the initial view for the business case builder
            switchCase('champion');
        }

    } catch (error) {
        console.error('Network error while fetching tab content:', error);
        mainContentPane.innerHTML = `<p class="text-red-600 font-semibold">Network Error: Could not load content.</p>`;
    }
}

/**
 * Handles the click event for a main application tab.
 * @param {string} activeTab - The name of the tab that was clicked.
 */
function changeTab(activeTab) {
    tabs.forEach(tab => {
        const tabBtn = document.getElementById(`tab-${tab}`);
        if (tabBtn) {
            tabBtn.classList.toggle('active', tab === activeTab);
        }
    });
    loadTabContent(activeTab);
}

/**
 * Renders the ApexChart for the Executive Oversight tab.
 */
function renderChart() {
    // Chart rendering logic remains the same
}

// Add an event listener to run when the DOM is fully loaded
document.addEventListener('DOMContentLoaded', () => {
    changeTab('dealreview');
});
