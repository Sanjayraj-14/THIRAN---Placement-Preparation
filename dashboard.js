/* Student dashboard: readiness, charts, profile editing and eligibility. */
(function () {
    const user = requireRole('STUDENT');
    if (!user) return;

    const $ = (id) => document.getElementById(id);
    const alertBox = $('alert');
    const profileForm = $('profileForm');
    let historyChart = null;
    let breakdownChart = null;

    $('welcome').textContent = 'Hi ' + user.fullName + ', here is your academic and placement overview';
    initLayout(user);
    document.getElementById('sidebar').addEventListener('click', (e) => {
        if (e.target.closest('#logoutBtn')) logout();
    });
    profileForm.addEventListener('submit', saveProfile);

    load();

    async function load() {
        try {
            const [profile, readiness, eligibility] = await Promise.all([
                api('/api/profile'),
                api('/api/readiness'),
                api('/api/eligibility')
            ]);
            renderStats(readiness, eligibility);
            renderCharts(readiness);
            fillProfile(profile);
            renderEligibility(eligibility.companies);
        } catch (err) {
            showAlert(alertBox, err.message);
        }
    }

    function renderStats(readiness, eligibility) {
        $('scoreValue').textContent = readiness.score;
        $('eligibleCount').textContent = eligibility.eligible;
        $('almostCount').textContent = eligibility.almostEligible;
    }

    function renderCharts(readiness) {
        if (historyChart) historyChart.destroy();
        if (breakdownChart) breakdownChart.destroy();

        historyChart = new Chart($('historyChart'), {
            type: 'line',
            data: {
                labels: readiness.history.map(h => new Date(h.recordedAt).toLocaleDateString()),
                datasets: [{
                    label: 'Readiness score',
                    data: readiness.history.map(h => h.score),
                    borderColor: '#2563eb',
                    backgroundColor: 'rgba(37, 99, 235, 0.12)',
                    fill: true,
                    tension: 0.3
                }]
            },
            options: {
                maintainAspectRatio: false,
                scales: { y: { min: 0, max: 100 } },
                plugins: { legend: { display: false } }
            }
        });

        breakdownChart = new Chart($('breakdownChart'), {
            type: 'bar',
            data: {
                labels: Object.keys(readiness.breakdown),
                datasets: [{
                    label: 'Score',
                    data: Object.values(readiness.breakdown),
                    backgroundColor: '#0ea5e9'
                }]
            },
            options: {
                indexAxis: 'y',
                maintainAspectRatio: false,
                scales: { x: { min: 0, max: 100 } },
                plugins: { legend: { display: false } }
            }
        });
    }

    function fillProfile(profile) {
        const f = profileForm.elements;
        f.cgpa.value = profile.cgpa ?? '';
        f.branch.value = profile.branch ?? '';
        f.backlogs.value = profile.backlogs ?? 0;
        f.skills.value = (profile.skills || []).join(', ');
        f.aptitudeScore.value = profile.aptitudeScore ?? 0;
        f.codingScore.value = profile.codingScore ?? 0;
        f.communicationScore.value = profile.communicationScore ?? 0;
        f.resumeScore.value = profile.resumeScore ?? 0;
        f.projectScore.value = profile.projectScore ?? 0;
    }

    async function saveProfile(event) {
        event.preventDefault();
        hideAlert(alertBox);
        const f = profileForm.elements;

        if (!profileForm.reportValidity()) return;

        const body = {
            cgpa: Number(f.cgpa.value),
            branch: f.branch.value.trim(),
            backlogs: Number(f.backlogs.value),
            skills: f.skills.value.split(',').map(s => s.trim()).filter(Boolean),
            aptitudeScore: Number(f.aptitudeScore.value),
            codingScore: Number(f.codingScore.value),
            communicationScore: Number(f.communicationScore.value),
            resumeScore: Number(f.resumeScore.value),
            projectScore: Number(f.projectScore.value)
        };

        try {
            await api('/api/profile', { method: 'PUT', body });
            showAlert(alertBox, 'Profile saved. Your readiness score has been updated.', 'success');
            await load();
        } catch (err) {
            showAlert(alertBox, err.message);
        }
    }

    function renderEligibility(companies) {
        const body = $('eligibilityBody');
        if (!companies.length) {
            body.innerHTML = '<tr><td colspan="4" class="empty">No companies have been added yet.</td></tr>';
            return;
        }

        const statusView = {
            ELIGIBLE: { label: 'Eligible', css: 'ok' },
            ALMOST_ELIGIBLE: { label: 'Almost eligible', css: 'warn' },
            NOT_ELIGIBLE: { label: 'Not eligible', css: 'muted' }
        };

        body.innerHTML = companies.map(c => {
            const s = statusView[c.status];
            const gaps = c.gaps.length
                ? c.gaps.map(escapeHtml).join('<br>')
                : '<span class="hint">None</span>';
            return `
                <tr>
                    <td><strong>${escapeHtml(c.companyName)}</strong></td>
                    <td>${escapeHtml(c.packageLpa)} LPA</td>
                    <td><span class="badge ${s.css}">${s.label}</span></td>
                    <td>${gaps}</td>
                </tr>`;
        }).join('');
    }
})();
