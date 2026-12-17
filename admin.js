/* Placement officer panel: analytics and company management. */
(function () {
    const user = requireRole('ADMIN');
    if (!user) return;

    const $ = (id) => document.getElementById(id);
    const alertBox = $('alert');
    const form = $('companyForm');
    const cancelBtn = $('cancelEdit');
    const driveForm = $('driveForm');
    const questionForm = $('questionForm');
    const resourceForm = $('resourceForm');
    let distributionChart = null;
    let companies = [];
    let drives = [];
    let questions = [];
    let resources = [];

    $('welcome').textContent = user.fullName;
    $('logoutBtn').addEventListener('click', logout);
    form.addEventListener('submit', saveCompany);
    cancelBtn.addEventListener('click', resetForm);
    $('companyBody').addEventListener('click', onTableClick);
    driveForm.addEventListener('submit', saveDrive);
    $('cancelDriveEdit').addEventListener('click', resetDriveForm);
    $('driveBody').addEventListener('click', onDriveTableClick);
    questionForm.addEventListener('submit', saveQuestion);
    $('cancelQuestionEdit').addEventListener('click', resetQuestionForm);
    $('questionBody').addEventListener('click', onQuestionTableClick);
    resourceForm.addEventListener('submit', saveResource);
    $('cancelResourceEdit').addEventListener('click', resetResourceForm);
    $('resourceAdminList').addEventListener('click', onResourceListClick);

    load();

    async function load() {
        try {
            const [analytics, list, driveList, questionList, resourceList] = await Promise.all([
                api('/api/admin/analytics'),
                api('/api/companies'),
                api('/api/admin/drives'),
                api('/api/admin/questions'),
                api('/api/admin/resources')
            ]);
            companies = list;
            drives = driveList;
            questions = questionList;
            resources = resourceList;
            renderCompanies(list);
            renderDrives();
            renderQuestions();
            renderResources();
            renderAnalytics(analytics);
        } catch (err) {
            showAlert(alertBox, err.message);
        }
    }

    function renderAnalytics(a) {
        $('totalStudents').textContent = a.totalStudents;
        $('avgReadiness').textContent = a.averageReadiness.toFixed(1);
        $('companyCount').textContent = companies.length;

        if (!window.Chart) {
            showAlert(alertBox, 'Analytics chart library could not load. Placement management is still available.');
            return;
        }
        if (distributionChart) distributionChart.destroy();
        distributionChart = new Chart($('distributionChart'), {
            type: 'bar',
            data: {
                labels: Object.keys(a.distribution),
                datasets: [{
                    label: 'Students',
                    data: Object.values(a.distribution),
                    backgroundColor: ['#fca5a5', '#fcd34d', '#93c5fd', '#86efac']
                }]
            },
            options: {
                maintainAspectRatio: false,
                plugins: { legend: { display: false } },
                scales: { y: { beginAtZero: true, ticks: { precision: 0 } } }
            }
        });
    }

    function renderCompanies(list) {
        const body = $('companyBody');
        $('companyCount').textContent = list.length;
        if (!list.length) {
            body.innerHTML = '<tr><td colspan="8" class="empty">No companies yet. Add one above.</td></tr>';
            return;
        }
        body.innerHTML = list.map(c => `
            <tr>
                <td><strong>${escapeHtml(c.name)}</strong></td>
                <td>${escapeHtml(c.minCgpa)}</td>
                <td>${escapeHtml(c.maxBacklogs)}</td>
                <td>${escapeHtml(c.allowedBranches.join(', ') || 'All')}</td>
                <td>${escapeHtml(c.requiredSkills.join(', ') || '-')}</td>
                <td>${escapeHtml(c.packageLpa)} LPA</td>
                <td>${c.examPattern || (c.interviewRounds || []).length || (c.questionTypes || []).length
                    ? '<span class="badge ok">Configured</span>'
                    : '<span class="badge muted">Not set</span>'}</td>
                <td class="actions">
                    <button class="btn ghost small" type="button" data-action="edit" data-id="${c.id}">Edit</button>
                    <button class="btn danger small" type="button" data-action="delete" data-id="${c.id}">Delete</button>
                </td>
            </tr>`).join('');
    }

    function onTableClick(event) {
        const button = event.target.closest('button[data-action]');
        if (!button) return;
        const id = Number(button.dataset.id);
        if (button.dataset.action === 'edit') {
            startEdit(id);
        } else if (button.dataset.action === 'delete') {
            removeCompany(id);
        }
    }

    function startEdit(id) {
        const c = companies.find(x => x.id === id);
        if (!c) return;
        const f = form.elements;
        f.id.value = c.id;
        f.name.value = c.name;
        f.description.value = c.description || '';
        f.minCgpa.value = c.minCgpa;
        f.maxBacklogs.value = c.maxBacklogs;
        f.packageLpa.value = c.packageLpa;
        f.allowedBranches.value = c.allowedBranches.join(', ');
        f.requiredSkills.value = c.requiredSkills.join(', ');
        f.examPattern.value = c.examPattern || '';
        f.interviewRounds.value = (c.interviewRounds || []).join(', ');
        f.questionTypes.value = (c.questionTypes || []).join(', ');
        f.salaryDetails.value = c.salaryDetails || '';
        $('formTitle').textContent = 'Edit company';
        $('saveCompany').textContent = 'Save changes';
        cancelBtn.hidden = false;
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    function resetForm() {
        form.reset();
        form.elements.id.value = '';
        $('formTitle').textContent = 'Add company';
        $('saveCompany').textContent = 'Add company';
        cancelBtn.hidden = true;
    }

    function listFrom(value) {
        return value.split(',').map(s => s.trim()).filter(Boolean);
    }

    async function saveCompany(event) {
        event.preventDefault();
        hideAlert(alertBox);
        if (!form.reportValidity()) return;

        const f = form.elements;
        const body = {
            name: f.name.value.trim(),
            description: f.description.value.trim(),
            minCgpa: Number(f.minCgpa.value),
            maxBacklogs: Number(f.maxBacklogs.value),
            packageLpa: Number(f.packageLpa.value),
            allowedBranches: listFrom(f.allowedBranches.value),
            requiredSkills: listFrom(f.requiredSkills.value),
            examPattern: f.examPattern.value.trim(),
            interviewRounds: listFrom(f.interviewRounds.value),
            questionTypes: listFrom(f.questionTypes.value),
            salaryDetails: f.salaryDetails.value.trim()
        };

        const id = f.id.value;
        try {
            if (id) {
                await api('/api/admin/companies/' + id, { method: 'PUT', body });
                showAlert(alertBox, 'Company updated.', 'success');
            } else {
                await api('/api/admin/companies', { method: 'POST', body });
                showAlert(alertBox, 'Company added.', 'success');
            }
            resetForm();
            await load();
        } catch (err) {
            showAlert(alertBox, err.message);
        }
    }

    async function removeCompany(id) {
        const c = companies.find(x => x.id === id);
        if (!c || !confirm(`Delete ${c.name}? This cannot be undone.`)) return;
        try {
            await api('/api/admin/companies/' + id, { method: 'DELETE' });
            showAlert(alertBox, 'Company deleted.', 'success');
            await load();
        } catch (err) {
            showAlert(alertBox, err.message);
        }
    }

    function renderDrives() {
        const body = $('driveBody');
        if (!drives.length) {
            body.innerHTML = '<tr><td colspan="4" class="empty">No placement drives have been added.</td></tr>';
            return;
        }
        body.innerHTML = drives.map(d => `
            <tr>
                <td><strong>${escapeHtml(d.companyName)}</strong><br>${escapeHtml(d.roleTitle)}</td>
                <td>${escapeHtml(d.driveDate)}</td>
                <td>${escapeHtml(d.registrationDeadline)}</td>
                <td class="actions">
                    <button class="btn ghost small" type="button" data-action="edit-drive" data-id="${d.id}">Edit</button>
                    <button class="btn danger small" type="button" data-action="delete-drive" data-id="${d.id}">Delete</button>
                </td>
            </tr>`).join('');
    }

    function onDriveTableClick(event) {
        const button = event.target.closest('button[data-action]');
        if (!button) return;
        const id = Number(button.dataset.id);
        if (button.dataset.action === 'edit-drive') {
            const d = drives.find(item => item.id === id);
            if (!d) return;
            const f = driveForm.elements;
            f.id.value = d.id;
            f.companyName.value = d.companyName;
            f.roleTitle.value = d.roleTitle;
            f.driveDate.value = d.driveDate;
            f.registrationDeadline.value = d.registrationDeadline;
            f.details.value = d.details || '';
            f.registrationUrl.value = d.registrationUrl || '';
            $('saveDrive').textContent = 'Save changes';
            $('cancelDriveEdit').hidden = false;
            document.querySelector('#drives h2').scrollIntoView({ behavior: 'smooth' });
        } else if (button.dataset.action === 'delete-drive') {
            deleteDrive(id);
        }
    }

    function resetDriveForm() {
        driveForm.reset();
        driveForm.elements.id.value = '';
        $('saveDrive').textContent = 'Add drive';
        $('cancelDriveEdit').hidden = true;
    }

    async function saveDrive(event) {
        event.preventDefault();
        hideAlert(alertBox);
        if (!driveForm.reportValidity()) return;
        const f = driveForm.elements;
        const body = {
            companyName: f.companyName.value.trim(),
            roleTitle: f.roleTitle.value.trim(),
            driveDate: f.driveDate.value,
            registrationDeadline: f.registrationDeadline.value,
            details: f.details.value.trim(),
            registrationUrl: f.registrationUrl.value.trim()
        };
        const id = f.id.value;
        try {
            await api(id ? '/api/admin/drives/' + id : '/api/admin/drives', {
                method: id ? 'PUT' : 'POST',
                body
            });
            resetDriveForm();
            showAlert(alertBox, id ? 'Placement drive updated.' : 'Placement drive added.', 'success');
            await load();
        } catch (err) {
            showAlert(alertBox, err.message);
        }
    }

    async function deleteDrive(id) {
        const drive = drives.find(item => item.id === id);
        if (!drive || !confirm(`Delete the ${drive.companyName} drive?`)) return;
        try {
            await api('/api/admin/drives/' + id, { method: 'DELETE' });
            showAlert(alertBox, 'Placement drive deleted.', 'success');
            await load();
        } catch (err) {
            showAlert(alertBox, err.message);
        }
    }

    function renderQuestions() {
        const body = $('questionBody');
        if (!questions.length) {
            body.innerHTML = '<tr><td colspan="4" class="empty">No practice questions have been added.</td></tr>';
            return;
        }
        body.innerHTML = questions.map(q => `
            <tr>
                <td>${escapeHtml(q.category)}</td>
                <td>${escapeHtml(q.prompt)}</td>
                <td>${escapeHtml((q.options || []).join(' / '))}</td>
                <td class="actions">
                    <button class="btn ghost small" type="button" data-action="edit-question" data-id="${q.id}">Edit</button>
                    <button class="btn danger small" type="button" data-action="delete-question" data-id="${q.id}">Delete</button>
                </td>
            </tr>`).join('');
    }

    function onQuestionTableClick(event) {
        const button = event.target.closest('button[data-action]');
        if (!button) return;
        const id = Number(button.dataset.id);
        if (button.dataset.action === 'edit-question') {
            const q = questions.find(item => item.id === id);
            if (!q) return;
            const f = questionForm.elements;
            f.id.value = q.id;
            f.category.value = q.category;
            f.difficulty.value = q.difficulty;
            f.prompt.value = q.prompt;
            f.options.value = (q.options || []).join('\n');
            f.correctOption.value = q.correctOption;
            f.explanation.value = q.explanation || '';
            $('saveQuestion').textContent = 'Save changes';
            $('cancelQuestionEdit').hidden = false;
            document.querySelector('#questions h2').scrollIntoView({ behavior: 'smooth' });
        } else if (button.dataset.action === 'delete-question') {
            deleteQuestion(id);
        }
    }

    function resetQuestionForm() {
        questionForm.reset();
        questionForm.elements.id.value = '';
        $('saveQuestion').textContent = 'Add question';
        $('cancelQuestionEdit').hidden = true;
    }

    async function saveQuestion(event) {
        event.preventDefault();
        hideAlert(alertBox);
        if (!questionForm.reportValidity()) return;
        const f = questionForm.elements;
        const body = {
            category: f.category.value,
            difficulty: f.difficulty.value,
            prompt: f.prompt.value.trim(),
            options: f.options.value.split(/\r?\n/).map(option => option.trim()).filter(Boolean),
            correctOption: Number(f.correctOption.value),
            explanation: f.explanation.value.trim()
        };
        const id = f.id.value;
        try {
            await api(id ? '/api/admin/questions/' + id : '/api/admin/questions', {
                method: id ? 'PUT' : 'POST',
                body
            });
            resetQuestionForm();
            showAlert(alertBox, id ? 'Question updated.' : 'Question added.', 'success');
            await load();
        } catch (err) {
            showAlert(alertBox, err.message);
        }
    }

    async function deleteQuestion(id) {
        if (!questions.some(item => item.id === id) || !confirm('Delete this practice question?')) return;
        try {
            await api('/api/admin/questions/' + id, { method: 'DELETE' });
            showAlert(alertBox, 'Question deleted.', 'success');
            await load();
        } catch (err) {
            showAlert(alertBox, err.message);
        }
    }

    function renderResources() {
        const list = $('resourceAdminList');
        if (!resources.length) {
            list.innerHTML = '<p class="empty-state">No resources have been added.</p>';
            return;
        }
        list.innerHTML = resources.map(r => {
            const safeUrl = externalUrl(r.url);
            const title = safeUrl
                ? `<a href="${escapeHtml(safeUrl)}" target="_blank" rel="noopener noreferrer">${escapeHtml(r.title)}</a>`
                : escapeHtml(r.title);
            return `<article class="placement-list-item">
                <div><strong>${title}</strong><span class="badge muted">${escapeHtml(r.category)}</span></div>
                <p>${escapeHtml(r.description || '')}</p>
                <small>${escapeHtml((r.tags || []).join(', '))}</small>
                <div class="actions">
                    <button class="btn ghost small" type="button" data-action="edit-resource" data-id="${r.id}">Edit</button>
                    <button class="btn danger small" type="button" data-action="delete-resource" data-id="${r.id}">Delete</button>
                </div>
            </article>`;
        }).join('');
    }

    function externalUrl(value) {
        try {
            const url = new URL(value, window.location.origin);
            return url.protocol === 'http:' || url.protocol === 'https:' ? url.href : '';
        } catch (err) {
            return '';
        }
    }

    function onResourceListClick(event) {
        const button = event.target.closest('button[data-action]');
        if (!button) return;
        const id = Number(button.dataset.id);
        if (button.dataset.action === 'edit-resource') {
            const r = resources.find(item => item.id === id);
            if (!r) return;
            const f = resourceForm.elements;
            f.id.value = r.id;
            f.title.value = r.title;
            f.category.value = r.category;
            f.url.value = r.url;
            f.description.value = r.description || '';
            f.tags.value = (r.tags || []).join(', ');
            $('saveResource').textContent = 'Save changes';
            $('cancelResourceEdit').hidden = false;
            document.querySelector('#resources h2').scrollIntoView({ behavior: 'smooth' });
        } else if (button.dataset.action === 'delete-resource') {
            deleteResource(id);
        }
    }

    function resetResourceForm() {
        resourceForm.reset();
        resourceForm.elements.id.value = '';
        $('saveResource').textContent = 'Add resource';
        $('cancelResourceEdit').hidden = true;
    }

    async function saveResource(event) {
        event.preventDefault();
        hideAlert(alertBox);
        if (!resourceForm.reportValidity()) return;
        const f = resourceForm.elements;
        const body = {
            title: f.title.value.trim(),
            category: f.category.value.trim(),
            url: f.url.value.trim(),
            description: f.description.value.trim(),
            tags: listFrom(f.tags.value)
        };
        const id = f.id.value;
        try {
            await api(id ? '/api/admin/resources/' + id : '/api/admin/resources', {
                method: id ? 'PUT' : 'POST',
                body
            });
            resetResourceForm();
            showAlert(alertBox, id ? 'Resource updated.' : 'Resource added.', 'success');
            await load();
        } catch (err) {
            showAlert(alertBox, err.message);
        }
    }

    async function deleteResource(id) {
        const resource = resources.find(item => item.id === id);
        if (!resource || !confirm(`Delete ${resource.title}?`)) return;
        try {
            await api('/api/admin/resources/' + id, { method: 'DELETE' });
            showAlert(alertBox, 'Resource deleted.', 'success');
            await load();
        } catch (err) {
            showAlert(alertBox, err.message);
        }
    }
})();
