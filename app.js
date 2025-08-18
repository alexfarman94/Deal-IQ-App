// A list of all available tab names.
const tabs = ['opportunity', 'dealreview', 'dealprep', 'dealiq', 'businesscase', 'customerstories', 'oversight'];
let currentChart = null;

// --- FAKE DATA OBJECT ---
const dealData = {
    accountName: 'Northern Gas & Power',
    opportunityValue: '£250,000',
    stage: 'Evaluation',
    closeDate: '31/08/2025',
    accountOwner: 'Alex Farman',
    opportunityScore: 82,
    dealPrep: {
        accountName: 'Quince',
        executiveSummary: `
          <ul>
            <li><strong>Primary Goal:</strong> Consolidate HR, recruiting, and performance into a single platform to support a 450 → 900 headcount plan over 18 months.</li>
            <li><strong>Key Drivers:</strong> Leadership wants global visibility, fewer manual processes, and faster time-to-hire. Current stack is fragmented across regions.</li>
            <li><strong>Business Outcomes:</strong> 30% reduction in admin time, 2x faster onboarding, and a single source of truth for people data.</li>
          </ul>
        `,
        suggestedWinThemes: `
          <ul>
            <li><strong>One Platform, Zero Silos:</strong> Unified HRIS + ATS + Performance with shared data model.</li>
            <li><strong>Time-to-Value:</strong> Prescriptive implementation playbooks with go‑live in 60–90 days for Phase 1.</li>
            <li><strong>Secure & Compliant:</strong> SOC 2, ISO 27001, granular permissions, and regional data residency options.</li>
          </ul>
        `,
        painsAndChallenges: `
| Key Wants/Needs | Current Pains/Challenges | Supporting Quote/Context |
|---|---|---|
| Global HRIS + modern ATS | Hiring tracked in spreadsheets; offer approvals happen via email | <span class="quote">“I can't see pipeline or time‑to‑hire without chasing people.” – Avery Li, TA Lead</span> |
| Manager self‑service | HR is bottlenecked for basic changes and letters | <span class="quote">“My team spends hours on address changes and contract edits.” – Jordan Patel, HR Ops</span> |
| Clean reporting | Inconsistent fields across regions; no single data model | <span class="quote">“Our UK and DE files don't line up, so reports break.” – Sofia Kramer, FP&amp;A</span> |
| Payroll integrations | Manual CSV uploads to payroll each month | <span class="quote">“Cutoff day is a fire drill.” – Marta Diaz, Payroll</span> |
| Scalable onboarding | New hire tasks live in separate tools; missed steps | <span class="quote">“Equipment requests fall through the cracks.” – Tom Reed, IT</span> |
        `,
        solutionRequirements: `
          <div class="custom-list-item">
            <strong>Unified Core + ATS</strong>
            <p>Shared candidate/employee profile, single permissions model, and consolidated activity timeline.</p>
          </div>
          <div class="custom-list-item">
            <strong>Localization & Policies</strong>
            <p>Country packs (UK, DE, ES), holiday calendars, localized documents, and multi‑currency comp.</p>
          </div>
          <div class="custom-list-item">
            <strong>Workflow Automation</strong>
            <p>No‑code flows for approvals, document generation, and provisioning; SLA reminders for managers.</p>
          </div>
          <div class="custom-list-item">
            <strong>Integrations</strong>
            <p>Bi‑directional payroll (Sage UK), SAML SSO, SCIM, and a BI connector for Snowflake/BigQuery.</p>
          </div>
        `,
        stakeholders: `
          <ul>
            <li><strong>Emma Shah (VP People):</strong> <strong>Role:</strong> Economic Buyer – focused on global visibility and compliance.</li>
            <li><strong>Leo Park (HR Ops Manager):</strong> <strong>Role:</strong> Champion – wants automation and fewer manual steps.</li>
            <li><strong>Avery Li (TA Lead):</strong> <strong>Role:</strong> Key Influencer – prioritizes candidate experience and structured pipeline.</li>
            <li><strong>Tom Reed (IT Manager):</strong> <strong>Role:</strong> Technical Gatekeeper – security, SSO, and provisioning.</li>
          </ul>
        `,
        currentTools: `
| Category | Tool |
|---|---|
| **Core HR** | Patchwork HR (legacy) |
| **Payroll** | Sage (UK), PaySpace (ZA) |
| **ATS** | Airtable + email |
| **Performance** | Lattice (partial rollout) |
| **LMS** | Learnly |
| **Docs & Comms** | Google Workspace, Slack |
        `,
        competitiveTech: `
| Competitor | What Prospect Likes | What Prospect Dislikes |
|---|---|---|
| **TalentFlow** | Clean candidate pipeline & email sync | Separate core HR; duplicate profiles |
| **PeopleBox** | Simple HR basics | Weak reporting; limited country packs |
| **Northstar HR** | Strong compliance templates | Rigid workflows; long implementation |
        `
      }
};

// --- HELPER FUNCTIONS ---

function createTableFromMarkdown(markdownString) {
    const table = document.createElement('table');
    const thead = document.createElement('thead');
    const tbody = document.createElement('tbody');
    const lines = markdownString.trim().split('\n').map(line => line.trim());
    const headerLine = lines[0];
    const headers = headerLine.split('|').map(h => h.trim()).filter(Boolean);
    const headerRow = document.createElement('tr');
    headers.forEach(headerText => {
        const th = document.createElement('th');
        th.textContent = headerText;
        headerRow.appendChild(th);
    });
    thead.appendChild(headerRow);
    const bodyLines = lines.slice(2);
    bodyLines.forEach(line => {
        const cells = line.split('|').map(c => c.trim()).filter(Boolean);
        const bodyRow = document.createElement('tr');
        cells.forEach(cellText => {
            const td = document.createElement('td');
            td.innerHTML = cellText;
            bodyRow.appendChild(td);
        });
        tbody.appendChild(bodyRow);
    });
    table.appendChild(thead);
    table.appendChild(tbody);
    return table;
}

function looksLikeHTML(str) { return /^</.test(String(str).trim()); }

function renderContent(el, content) {
    if (!el || !content) return;
    const textContent = String(content).trim();
    const forceMarkdownTable = new Set(['painsAndChallenges', 'currentTools', 'competitiveTech']);
    const isMarkdownTable = forceMarkdownTable.has(el.id.replace('dp-', ''));
    el.innerHTML = '';
    if (isMarkdownTable) {
        const tableElement = createTableFromMarkdown(textContent);
        el.appendChild(tableElement);
    } else if (looksLikeHTML(textContent)) {
        el.innerHTML = textContent;
    } else {
        el.textContent = textContent;
    }
}

// --- POPULATION FUNCTIONS ---

function populateHeader() {
    document.getElementById('account-name').textContent = dealData.accountName;
    document.getElementById('opportunity-value').textContent = dealData.opportunityValue;
    document.getElementById('opportunity-stage').textContent = dealData.stage;
    document.getElementById('close-date').textContent = dealData.closeDate;
    document.getElementById('account-owner').textContent = dealData.accountOwner;
}

function populateDealPrep() {
    const data = dealData.dealPrep;
    document.getElementById('dp-account-name').textContent = data.accountName;
    document.getElementById('dp-last-updated').textContent = new Date().toLocaleString();
    renderContent(document.getElementById('dp-executive-summary'), data.executiveSummary);
    renderContent(document.getElementById('dp-suggested-win-themes'), data.suggestedWinThemes);
    renderContent(document.getElementById('dp-pains-challenges'), data.painsAndChallenges);
    renderContent(document.getElementById('dp-solution-requirements'), data.solutionRequirements);
    renderContent(document.getElementById('dp-stakeholder-content'), data.stakeholders);
    renderContent(document.getElementById('dp-current-tools'), data.currentTools);
    renderContent(document.getElementById('dp-competitive-tech'), data.competitiveTech);
}

function populateContent(tabName) {
    if (tabName === 'opportunity') {
        const progressCircle = document.getElementById('progress-circle');
        if (progressCircle) {
            const circumference = 2 * 22 / 7 * 60;
            const offset = circumference - (dealData.opportunityScore / 100) * circumference;
            progressCircle.style.strokeDashoffset = offset;
            progressCircle.closest('div').querySelector('span').innerHTML = `${dealData.opportunityScore}<span class="text-2xl text-gray-500">/100</span>`;
        }
    } else if (tabName === 'dealprep') {
        populateDealPrep();
    }
}

// --- CORE APP LOGIC ---

function switchCase(caseType) {
    const championCase = document.getElementById('case-champion');
    const executiveCase = document.getElementById('case-executive');
    const championBtn = document.getElementById('btn-champion');
    const executiveBtn = document.getElementById('btn-executive');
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

async function loadTabContent(tabName) {
    const mainContentPane = document.getElementById('main-content-pane');
    const explanationPane = document.getElementById('explanation-pane');
    mainContentPane.innerHTML = `<p class="text-gray-500">Loading...</p>`;
    explanationPane.innerHTML = `<p class="text-gray-500">Loading...</p>`;
    try {
        const panePath = `panes/${tabName}.html`;
        const explanationPath = `explanations/${tabName}.html`;
        const mainResponse = await fetch(panePath);
        if (mainResponse.ok) {
            mainContentPane.innerHTML = await mainResponse.text();
        } else {
            mainContentPane.innerHTML = `<p class="text-red-600 font-semibold">Error: Could not load content.</p>`;
        }
        const explanationResponse = await fetch(explanationPath);
        if (explanationResponse.ok) {
            explanationPane.innerHTML = await explanationResponse.text();
        } else {
            explanationPane.innerHTML = `<p class="text-red-600 font-semibold">Error: Could not load explanation.</p>`;
        }
        populateContent(tabName);
        if (tabName === 'oversight') {
            renderChart();
        }
        if (tabName === 'businesscase') {
            switchCase('champion');
        }
    } catch (error) {
        console.error('Network error while fetching tab content:', error);
        mainContentPane.innerHTML = `<p class="text-red-600 font-semibold">Network Error: Could not load content.</p>`;
    }
}

function changeTab(activeTab) {
    tabs.forEach(tab => {
        const tabBtn = document.getElementById(`tab-${tab}`);
        if (tabBtn) {
            tabBtn.classList.toggle('active', tab === activeTab);
        }
    });
    loadTabContent(activeTab);
}

function renderChart() {
    // Chart rendering logic remains the same
}

document.addEventListener('DOMContentLoaded', () => {
    populateHeader();
    changeTab('dealreview');
});