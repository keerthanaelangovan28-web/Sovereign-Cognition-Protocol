/**
 * Popup UI Logic
 */

document.addEventListener('DOMContentLoaded', async () => {
    console.log('[Popup] Loading...');

    // Get stats from background
    const response = await chrome.runtime.sendMessage({ type: 'GET_STATS' });

    if (response && response.status === 'success') {
        updateUI(response.stats);
    }

    // Set up button handlers
    document.getElementById('open-dashboard')?.addEventListener('click', () => {
        const url = chrome.runtime.getURL('options/options.html');
        chrome.tabs.create({ url: url });
    });

    document.getElementById('settings')?.addEventListener('click', () => {
        const url = chrome.runtime.getURL('options/options.html') + '?tab=settings';
        chrome.tabs.create({ url: url });
    });
});

function updateUI(stats) {
    // Update immunity score (placeholder calculation)
    const immunityScore = calculateImmunityScore(stats);
    const scoreElement = document.getElementById('immunity-score');
    if (scoreElement) {
        scoreElement.textContent = immunityScore;
    }

    // Update simulation count
    const simCountElement = document.getElementById('sim-count');
    if (simCountElement) {
        simCountElement.textContent = stats.totalSimulations || 0;
    }

    // Update intervention count
    const intCountElement = document.getElementById('int-count');
    if (intCountElement) {
        intCountElement.textContent = stats.totalInterventions || 0;
    }

    // Update page status
    updatePageStatus(stats);
}

function calculateImmunityScore(stats) {
    // Simple calculation: higher immunity = lower average vulnerability
    if (!stats.averageVulnerability) return 50;

    const immunity = Math.round((1 - stats.averageVulnerability) * 100);
    return Math.max(0, Math.min(100, immunity));
}

function updatePageStatus(stats) {
    const statusEl = document.getElementById('page-status');
    if (!statusEl) return;

    const lastSim = stats.lastSimulation;
    if (lastSim && lastSim.analysis) {
        const risk = lastSim.analysis.overallRisk;

        if (risk > 0.7) {
            statusEl.className = 'status-badge danger';
            statusEl.innerHTML = '<span class="status-icon">⚠️</span><span class="status-text">High risk detected</span>';
        } else if (risk > 0.4) {
            statusEl.className = 'status-badge warning';
            statusEl.innerHTML = '<span class="status-icon">⚡</span><span class="status-text">Moderate risk</span>';
        } else {
            statusEl.className = 'status-badge safe';
            statusEl.innerHTML = '<span class="status-icon">✓</span><span class="status-text">Low risk</span>';
        }
    }
}
