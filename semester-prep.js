/* Subject syllabus, exam schedule, question-paper, and revision-plan actions. */
(function () {
    const user = requireRole('STUDENT');
    if (!user) return;

    const $ = id => document.getElementById(id);
    const alertBox = $('alert');
    const subjectForm = $('subjectForm');
    const subjectList = $('subjectList');
    const paperForm = $('paperForm');
    let dashboard = { subjects: [], papers: [], repeatedTopics: [] };

    initLayout(user);
    $('welcome').textContent = 'Hi, ' + user.fullName;
    $('sidebar').addEventListener('click', event => {
        if (event.target.closest('#logoutBtn')) logout();
    });

    subjectForm.addEventListener('submit', addSubject);
    subjectList.addEventListener('submit', onSubjectSubmit);
    subjectList.addEventListener('change', onUnitChange);
    subjectList.addEventListener('click', onSubjectClick);
    paperForm.addEventListener('submit', addPaper);
    $('paperList').addEventListener('click', onPaperClick);
    load();

    async function load() {
        hideAlert(alertBox);
        try {
            dashboard = await api('/api/academic/semester-prep');
            renderSummary();
            renderSubjects();
            renderPaperSubjectOptions();
            renderPapers();
            renderRepeatedTopics();
        } catch (err) {
            showAlert(alertBox, err.message);
        }
    }

    async function addSubject(event) {
        event.preventDefault();
        if (!subjectForm.reportValidity()) return;
        const form = new FormData(subjectForm);
        try {
            await api('/api/academic/semester-prep/subjects', {
                method: 'POST',
                body: { name: form.get('name').trim(), code: form.get('code').trim() }
            });
            subjectForm.reset();
            await load();
            showAlert(alertBox, 'Subject added.', 'success');
        } catch (err) {
            showAlert(alertBox, err.message);
        }
    }

    async function onSubjectSubmit(event) {
        const form = event.target;
        if (form.matches('.unit-form')) {
            event.preventDefault();
            if (!form.reportValidity()) return;
            const fields = new FormData(form);
            try {
                await api('/api/academic/semester-prep/subjects/' + form.dataset.subjectId + '/units', {
                    method: 'POST',
                    body: { unitNumber: Number(fields.get('unitNumber')), title: fields.get('title').trim() }
                });
                await load();
                showAlert(alertBox, 'Syllabus unit added.', 'success');
            } catch (err) {
                showAlert(alertBox, err.message);
            }
        } else if (form.matches('.exam-form')) {
            event.preventDefault();
            if (!form.reportValidity()) return;
            const fields = new FormData(form);
            try {
                await api('/api/academic/semester-prep/subjects/' + form.dataset.subjectId + '/exam', {
                    method: 'PUT',
                    body: { examName: fields.get('examName').trim(), examDate: fields.get('examDate') }
                });
                await load();
                showAlert(alertBox, 'Exam timetable saved.', 'success');
            } catch (err) {
                showAlert(alertBox, err.message);
            }
        }
    }

    async function onUnitChange(event) {
        const checkbox = event.target.closest('.unit-checkbox');
        if (!checkbox) return;
        const unit = findUnit(Number(checkbox.dataset.unitId));
        if (!unit) return;

        checkbox.disabled = true;
        try {
            await api('/api/academic/semester-prep/units/' + unit.id, {
                method: 'PUT',
                body: { title: unit.title, completed: checkbox.checked }
            });
            await load();
        } catch (err) {
            checkbox.checked = !checkbox.checked;
            checkbox.disabled = false;
            showAlert(alertBox, err.message);
        }
    }

    async function onSubjectClick(event) {
        const button = event.target.closest('button[data-action]');
        if (!button) return;

        if (button.dataset.action === 'generate-plan') {
            button.disabled = true;
            try {
                await api('/api/academic/semester-prep/exams/' + button.dataset.examId + '/plan', { method: 'POST' });
                await load();
                showAlert(alertBox, 'Revision plan generated and saved.', 'success');
            } catch (err) {
                button.disabled = false;
                showAlert(alertBox, err.message);
            }
        } else if (button.dataset.action === 'delete-unit') {
            if (!confirm('Remove this syllabus unit?')) return;
            try {
                await api('/api/academic/semester-prep/units/' + button.dataset.unitId, { method: 'DELETE' });
                await load();
                showAlert(alertBox, 'Syllabus unit removed.', 'success');
            } catch (err) {
                showAlert(alertBox, err.message);
            }
        }
    }

    async function addPaper(event) {
        event.preventDefault();
        if (!paperForm.reportValidity()) return;
        const fields = new FormData(paperForm);
        const topics = fields.get('topics').split(',').map(topic => topic.trim()).filter(Boolean);
        if (!topics.length) {
            showAlert(alertBox, 'Enter at least one topic for this paper.');
            return;
        }
        try {
            await api('/api/academic/semester-prep/subjects/' + fields.get('subjectId') + '/papers', {
                method: 'POST',
                body: {
                    title: fields.get('title').trim(),
                    year: Number(fields.get('year')),
                    url: fields.get('url').trim(),
                    topics
                }
            });
            paperForm.reset();
            await load();
            showAlert(alertBox, 'Previous-year paper saved.', 'success');
        } catch (err) {
            showAlert(alertBox, err.message);
        }
    }

    async function onPaperClick(event) {
        const button = event.target.closest('button[data-paper-id]');
        if (!button) return;
        if (!confirm('Remove this question paper?')) return;
        try {
            await api('/api/academic/semester-prep/papers/' + button.dataset.paperId, { method: 'DELETE' });
            await load();
            showAlert(alertBox, 'Question paper removed.', 'success');
        } catch (err) {
            showAlert(alertBox, err.message);
        }
    }

    function renderSummary() {
        const subjectCount = dashboard.subjects.length;
        const completed = dashboard.subjects.reduce((sum, subject) => sum + subject.completedUnits, 0);
        const total = dashboard.subjects.reduce((sum, subject) => sum + subject.totalUnits, 0);
        $('subjectCount').textContent = subjectCount;
        $('completedUnits').textContent = completed + '/' + total;

        const upcoming = dashboard.subjects
            .filter(subject => subject.exam && subject.exam.daysUntilExam >= 0)
            .sort((left, right) => left.exam.examDate.localeCompare(right.exam.examDate))[0];
        if (!upcoming) {
            $('nextExamCountdown').textContent = '--';
            $('nextExamName').textContent = 'add an exam date';
            return;
        }
        $('nextExamCountdown').textContent = upcoming.exam.daysUntilExam === 0
            ? 'Today'
            : upcoming.exam.daysUntilExam + ' days';
        $('nextExamName').textContent = upcoming.name + ' · ' + formatDate(upcoming.exam.examDate);
    }

    function renderSubjects() {
        subjectList.replaceChildren();
        if (!dashboard.subjects.length) {
            subjectList.appendChild(element('p', 'empty-state',
                'No subjects yet. Add one above to start tracking your syllabus.'));
            return;
        }
        dashboard.subjects.forEach(subject => subjectList.appendChild(createSubjectCard(subject)));
    }

    function createSubjectCard(subject) {
        const card = element('article', 'subject-card');
        const header = element('div', 'subject-card-header');
        const titleGroup = element('div', 'subject-title-group');
        titleGroup.append(element('span', 'subject-code', subject.code), element('h3', '', subject.name));
        header.append(titleGroup, element('strong', 'subject-progress-text', subject.progressPercent + '%'));
        card.appendChild(header);

        const progress = element('progress', 'subject-progress');
        progress.max = 100;
        progress.value = subject.progressPercent;
        progress.setAttribute('aria-label', subject.name + ' syllabus completion');
        card.append(progress, element('p', 'section-hint',
            subject.completedUnits + ' of ' + subject.totalUnits + ' units complete'));

        const unitList = element('div', 'unit-list');
        if (!subject.units.length) {
            unitList.appendChild(element('p', 'empty-state', 'No units added for this subject yet.'));
        } else {
            subject.units.forEach(unit => unitList.appendChild(createUnitRow(unit)));
        }
        card.appendChild(unitList);

        const unitForm = document.createElement('form');
        unitForm.className = 'form-grid unit-form';
        unitForm.dataset.subjectId = subject.id;
        unitForm.innerHTML = `
            <label>Unit number
                <input type="number" name="unitNumber" min="1" max="100" required>
            </label>
            <label>Unit title
                <input type="text" name="title" maxlength="160" placeholder="Relational model" required>
            </label>
            <div class="form-actions unit-form-actions"><button class="btn ghost small" type="submit">Add unit</button></div>`;
        card.appendChild(unitForm);
        card.appendChild(createExamPanel(subject));
        return card;
    }

    function createUnitRow(unit) {
        const row = element('div', 'unit-row');
        const label = element('label', 'unit-label');
        const checkbox = document.createElement('input');
        checkbox.type = 'checkbox';
        checkbox.className = 'unit-checkbox';
        checkbox.dataset.unitId = unit.id;
        checkbox.checked = unit.completed;
        checkbox.setAttribute('aria-label', 'Mark Unit ' + unit.unitNumber + ' complete');
        label.append(checkbox, element('span', 'unit-title',
            'Unit ' + unit.unitNumber + ': ' + unit.title));
        const remove = element('button', 'btn danger small', 'Remove');
        remove.type = 'button';
        remove.dataset.action = 'delete-unit';
        remove.dataset.unitId = unit.id;
        row.append(label, remove);
        return row;
    }

    function createExamPanel(subject) {
        const panel = element('div', 'exam-panel');
        panel.appendChild(element('h4', '', 'Exam timetable'));
        const examForm = document.createElement('form');
        examForm.className = 'form-grid exam-form';
        examForm.dataset.subjectId = subject.id;
        const examName = document.createElement('input');
        examName.type = 'text';
        examName.name = 'examName';
        examName.maxLength = 120;
        examName.required = true;
        examName.value = subject.exam ? subject.exam.examName : 'Semester exam';
        const examDate = document.createElement('input');
        examDate.type = 'date';
        examDate.name = 'examDate';
        const latestExamDate = new Date();
        latestExamDate.setDate(latestExamDate.getDate() + 365);
        examDate.min = localDateString(new Date());
        examDate.max = localDateString(latestExamDate);
        examDate.required = true;
        examDate.value = subject.exam ? subject.exam.examDate : '';
        examForm.append(
            labeledInput('Exam name', examName),
            labeledInput('Exam date', examDate));
        const saveButton = element('button', 'btn ghost small', 'Save exam date');
        saveButton.type = 'submit';
        const actions = element('div', 'form-actions exam-form-actions');
        actions.appendChild(saveButton);
        examForm.appendChild(actions);
        panel.appendChild(examForm);

        if (subject.exam) {
            const daysUntilExam = subject.exam.daysUntilExam;
            const countdown = daysUntilExam < 0
                ? 'Exam was ' + Math.abs(daysUntilExam) + ' days ago'
                : daysUntilExam === 0
                    ? 'Exam is today'
                    : daysUntilExam + ' days until ' + formatDate(subject.exam.examDate);
            panel.appendChild(element('p', 'exam-countdown', countdown));
            const hasIncompleteUnits = subject.units.some(unit => !unit.completed);
            const generate = element('button', 'btn primary small',
                subject.exam.revisionPlan ? 'Regenerate revision plan' : 'Generate revision plan');
            generate.type = 'button';
            generate.dataset.action = 'generate-plan';
            generate.dataset.examId = subject.exam.id;
            generate.disabled = !hasIncompleteUnits || daysUntilExam <= 0;
            panel.appendChild(generate);
            if (!hasIncompleteUnits) {
                panel.appendChild(element('p', 'section-hint', 'Add an incomplete unit to build a revision plan.'));
            }
            if (subject.exam.revisionPlan) panel.appendChild(createPlan(subject.exam.revisionPlan));
        } else {
            panel.appendChild(element('p', 'section-hint', 'Add an exam date to see its countdown and plan revision.'));
        }
        return panel;
    }

    function createPlan(plan) {
        const details = document.createElement('details');
        details.className = 'revision-plan';
        details.appendChild(element('summary', '',
            'Saved revision plan · ' + plan.days.length + ' days'));
        const list = document.createElement('ol');
        plan.days.forEach(day => {
            const item = element('li', 'revision-day');
            item.appendChild(element('strong', '', formatDate(day.date)));
            const tasks = document.createElement('ul');
            day.tasks.forEach(task => tasks.appendChild(element('li', '', task)));
            item.appendChild(tasks);
            list.appendChild(item);
        });
        details.appendChild(list);
        details.appendChild(element('p', 'planner-note',
            'This saved schedule is generated from your exam date and unfinished units. It is an automatic timetable-based plan, not AI-generated.'));
        return details;
    }

    function renderPaperSubjectOptions() {
        const select = $('paperSubject');
        const selected = select.value;
        select.replaceChildren(element('option', '', 'Select a subject'));
        select.options[0].value = '';
        dashboard.subjects.forEach(subject => {
            const option = element('option', '', subject.code + ' · ' + subject.name);
            option.value = subject.id;
            select.appendChild(option);
        });
        if (dashboard.subjects.some(subject => String(subject.id) === selected)) select.value = selected;
    }

    function renderPapers() {
        const list = $('paperList');
        list.replaceChildren();
        if (!dashboard.papers.length) {
            list.appendChild(element('p', 'empty-state', 'No papers saved yet.'));
            return;
        }
        dashboard.papers.forEach(paper => {
            const row = element('article', 'paper-row');
            const info = element('div', 'paper-info');
            info.appendChild(element('span', 'paper-subject-label', paper.subjectName + ' · ' + paper.year));
            const link = element('a', 'paper-title', paper.title);
            link.href = paper.url;
            link.target = '_blank';
            link.rel = 'noopener noreferrer';
            info.appendChild(link);
            const tags = element('div', 'topic-tags');
            paper.topics.forEach(topic => tags.appendChild(element('span', 'topic-tag', topic)));
            info.appendChild(tags);
            const remove = element('button', 'btn danger small', 'Remove');
            remove.type = 'button';
            remove.dataset.paperId = paper.id;
            row.append(info, remove);
            list.appendChild(row);
        });
    }

    function renderRepeatedTopics() {
        const container = $('repeatedTopics');
        container.replaceChildren();
        if (!dashboard.repeatedTopics.length) {
            container.appendChild(element('p', 'empty-state',
                'No repeated topics yet. Add the same topic to two or more papers.'));
            return;
        }
        dashboard.repeatedTopics.forEach(item => {
            const row = element('div', 'repeated-topic');
            row.appendChild(element('strong', '', item.topic));
            row.appendChild(element('span', 'repeated-topic-count', 'In ' + item.paperCount + ' papers'));
            row.appendChild(element('small', '', 'Years: ' + item.years.join(', ')));
            container.appendChild(row);
        });
    }

    function findUnit(unitId) {
        for (const subject of dashboard.subjects) {
            const unit = subject.units.find(item => item.id === unitId);
            if (unit) return unit;
        }
        return null;
    }

    function labeledInput(labelText, input) {
        const label = element('label');
        label.append(element('span', '', labelText), input);
        return label;
    }

    function element(tag, className, text) {
        const item = document.createElement(tag);
        if (className) item.className = className;
        if (text !== undefined) item.textContent = text;
        return item;
    }

    function formatDate(date) {
        return new Date(date + 'T00:00:00').toLocaleDateString(undefined, {
            month: 'short',
            day: 'numeric',
            year: 'numeric'
        });
    }

    function localDateString(date) {
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        return date.getFullYear() + '-' + month + '-' + day;
    }
})();
