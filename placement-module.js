/* Role-specific student placement workflows. */
(function () {
    const user = requireRole('STUDENT');
    if (!user) return;

    const MODULES = {
        'prep-kits': ['Company prep kits', 'MODULE 5'],
        resume: ['Resume analyzer & builder', 'MODULE 6'],
        practice: ['Aptitude & coding practice', 'MODULE 7'],
        interview: ['Mock interview', 'MODULE 8'],
        roadmap: ['Personalized roadmap', 'MODULE 9'],
        drives: ['Drive calendar & reminders', 'MODULE 11'],
        resources: ['Placement resource library', 'MODULE 13']
    };
    const pageName = document.body.dataset.placementModule;
    if (!MODULES[pageName]) return;

    const $ = id => document.getElementById(id);
    const alertBox = $('alert');
    const [title] = MODULES[pageName];
    let interviewRecognition = null;
    document.title = title + ' | THIRAN';
    $('pageTitle').textContent = title;
    $('welcome').textContent = 'Hi, ' + user.fullName;
    initLayout(user);
    $('sidebar').addEventListener('click', event => {
        if (event.target.closest('#logoutBtn')) logout();
    });

    if (pageName === 'prep-kits') loadPrepKits();
    if (pageName === 'resume') initResume();
    if (pageName === 'practice') initPractice();
    if (pageName === 'interview') initInterview();
    if (pageName === 'roadmap') initRoadmap();
    if (pageName === 'drives') loadDrives();
    if (pageName === 'resources') initResourceLibrary();

    async function loadPrepKits() {
        try {
            const companies = await api('/api/companies');
            const list = $('kitList');
            list.replaceChildren();
            if (!companies.length) return empty(list, 'No company prep kits have been published.');
            companies.forEach(company => {
                const card = node('article', 'placement-card');
                const heading = node('div', 'placement-card-heading');
                heading.append(node('h3', '', company.name), node('strong', 'salary-chip',
                    company.salaryDetails || (company.packageLpa + ' LPA')));
                card.append(heading);
                card.append(node('p', 'section-hint', company.description || 'Company information'));
                card.append(node('p', '', 'Eligibility: CGPA ' + company.minCgpa
                    + '+ · backlogs up to ' + company.maxBacklogs
                    + ' · branches: ' + (company.allowedBranches.length ? company.allowedBranches.join(', ') : 'all')));
                card.append(node('p', '', 'Required skills: '
                    + (company.requiredSkills.length ? company.requiredSkills.join(', ') : 'Not specified')));
                if (company.examPattern) card.append(node('p', '', 'Exam pattern: ' + company.examPattern));
                appendList(card, 'Interview rounds', company.interviewRounds);
                appendList(card, 'Common question types', company.questionTypes);
                list.appendChild(card);
            });
        } catch (err) {
            showAlert(alertBox, err.message);
        }
    }

    function initResume() {
        $('resumeUploadForm').addEventListener('submit', uploadResume);
        $('resumeBuilderForm').addEventListener('submit', buildResume);
        loadResumeHistory();
    }

    async function uploadResume(event) {
        event.preventDefault();
        const file = new FormData(event.currentTarget).get('file');
        if (!file || !file.size) return showAlert(alertBox, 'Choose a PDF or DOCX file.');
        const headers = { Accept: 'application/json', Authorization: 'Bearer ' + Auth.token() };
        try {
            const response = await fetch('/api/placement/resume/analyze', {
                method: 'POST',
                headers,
                body: new FormData(event.currentTarget)
            });
            const result = await readResponse(response);
            showResumeResult(result);
            await loadResumeHistory();
            showAlert(alertBox, 'Local resume check completed and saved.', 'success');
        } catch (err) {
            showAlert(alertBox, err.message);
        }
    }

    async function buildResume(event) {
        event.preventDefault();
        const form = event.currentTarget;
        if (!form.reportValidity()) return;
        const values = new FormData(form);
        try {
            const result = await api('/api/placement/resume/builder', {
                method: 'POST',
                body: {
                    fullName: values.get('fullName').trim(),
                    email: values.get('email').trim(),
                    headline: values.get('headline').trim(),
                    education: values.get('education').trim(),
                    skills: values.get('skills').trim(),
                    experience: values.get('experience').trim(),
                    projects: values.get('projects').trim()
                }
            });
            showResumeResult(result);
            await loadResumeHistory();
            showAlert(alertBox, 'Resume draft built and saved.', 'success');
        } catch (err) {
            showAlert(alertBox, err.message);
        }
    }

    async function loadResumeHistory() {
        try {
            const history = await api('/api/placement/resume/history');
            const list = $('resumeHistory');
            list.replaceChildren();
            if (!history.length) return empty(list, 'No resume checks yet.');
            history.forEach(result => list.appendChild(node('article', 'placement-card',
                result.fileName + ' · ' + result.atsScore + '% · ' + formatDateTime(result.createdAt))));
        } catch (err) {
            showAlert(alertBox, err.message);
        }
    }

    function showResumeResult(result) {
        const container = $('resumeResult');
        container.replaceChildren();
        container.append(node('strong', 'result-score', 'Basic section score: ' + result.atsScore + '/100'));
        const notice = node('p', 'planner-note',
            result.aiGenerated ? 'AI suggestions included.' : 'This is a local structure check, not an AI ATS score.');
        container.appendChild(notice);
        const list = node('ul', 'module-feature-list');
        result.findings.forEach(item => list.appendChild(node('li', '', item)));
        container.appendChild(list);
    }

    function initPractice() {
        const form = $('practiceForm');
        const start = $('startTest');
        let currentQuestions = [];
        let timer = null;
        let startedAt = 0;
        let secondsLeft = 300;
        let isSubmitting = false;

        start.addEventListener('click', async () => {
            hideAlert(alertBox);
            try {
                currentQuestions = await api('/api/placement/practice/questions?category='
                    + encodeURIComponent($('practiceCategory').value));
                if (!currentQuestions.length) {
                    showAlert(alertBox, 'No questions are available in this category yet.');
                    return;
                }
                renderQuestions(currentQuestions);
                $('practiceResult').replaceChildren();
                form.hidden = false;
                start.disabled = true;
                isSubmitting = false;
                secondsLeft = 300;
                startedAt = Date.now();
                updateTimer();
                timer = window.setInterval(() => {
                    secondsLeft--;
                    updateTimer();
                    if (secondsLeft <= 0) submitCurrentTest(true);
                }, 1000);
            } catch (err) {
                showAlert(alertBox, err.message);
            }
        });

        form.addEventListener('submit', event => {
            event.preventDefault();
            submitCurrentTest(false);
        });

        async function submitCurrentTest(allowUnanswered) {
            if (!currentQuestions.length || !start.disabled || isSubmitting) return;
            isSubmitting = true;
            clearInterval(timer);
            const answers = {};
            for (const question of currentQuestions) {
                const selected = form.querySelector('input[name="q-' + question.id + '"]:checked');
                if (!selected && !allowUnanswered) {
                    showAlert(alertBox, 'Answer each question before submitting the test.');
                    start.disabled = false;
                    form.hidden = false;
                    currentQuestions = [];
                    isSubmitting = false;
                    return;
                }
                answers[question.id] = selected ? Number(selected.value) : -1;
            }
            try {
                const result = await api('/api/placement/practice/attempts', {
                    method: 'POST',
                    body: {
                        category: $('practiceCategory').value,
                        answers,
                        durationSeconds: Math.min(7200, Math.floor((Date.now() - startedAt) / 1000))
                    }
                });
                showAttempt(result, currentQuestions);
                await loadPracticeHistory();
                form.hidden = true;
                currentQuestions = [];
            } catch (err) {
                showAlert(alertBox, err.message);
            } finally {
                start.disabled = false;
                isSubmitting = false;
            }
        }

        async function loadPracticeHistory() {
            try {
                const history = await api('/api/placement/practice/attempts');
                const list = $('practiceHistory');
                list.replaceChildren();
                if (!history.length) return empty(list, 'No test attempts yet.');
                history.forEach(attempt => list.appendChild(node('article', 'placement-card',
                    attempt.category + ': ' + attempt.score + '/' + attempt.total
                    + ' · ' + formatDateTime(attempt.completedAt))));
            } catch (err) {
                showAlert(alertBox, err.message);
            }
        }

        function updateTimer() {
            const minutes = String(Math.floor(Math.max(0, secondsLeft) / 60)).padStart(2, '0');
            const seconds = String(Math.max(0, secondsLeft) % 60).padStart(2, '0');
            $('testTimer').textContent = minutes + ':' + seconds;
        }

        loadCodeDrafts();
        loadPracticeHistory();
        $('codeDraftForm').addEventListener('submit', saveCodeDraft);
    }

    function renderQuestions(questions) {
        const list = $('questionList');
        list.replaceChildren();
        questions.forEach((question, index) => {
            const fieldset = document.createElement('fieldset');
            fieldset.className = 'question-fieldset';
            fieldset.appendChild(node('legend', '', (index + 1) + '. ' + question.prompt));
            question.options.forEach((option, optionIndex) => {
                const label = node('label', 'choice-row');
                const input = document.createElement('input');
                input.type = 'radio';
                input.name = 'q-' + question.id;
                input.value = optionIndex;
                input.required = true;
                label.append(input, node('span', '', option));
                fieldset.appendChild(label);
            });
            list.appendChild(fieldset);
        });
    }

    function showAttempt(result, questions) {
        const container = $('practiceResult');
        container.replaceChildren(node('h3', '', 'Score: ' + result.score + '/' + result.total));
        result.review.forEach(item => {
            const question = questions.find(entry => entry.id === item.questionId);
            const selected = item.selectedOption < 0 ? 'Not answered' : question.options[item.selectedOption];
            const answer = question.options[item.correctOption];
            const card = node('article', 'placement-card');
            card.append(node('strong', '', (item.correct ? 'Correct — ' : 'Review — ') + question.prompt));
            card.append(node('p', '', 'Your answer: ' + selected + ' · Correct answer: ' + answer));
            card.append(node('p', 'section-hint', item.explanation));
            container.appendChild(card);
        });
    }

    async function saveCodeDraft(event) {
        event.preventDefault();
        const form = event.currentTarget;
        if (!form.reportValidity()) return;
        const fields = new FormData(form);
        try {
            await api('/api/placement/code/drafts', {
                method: 'POST',
                body: { title: fields.get('title').trim(), sourceCode: fields.get('sourceCode') }
            });
            form.reset();
            await loadCodeDrafts();
            showAlert(alertBox, 'Private code draft saved. It was not sent to an external runner.', 'success');
        } catch (err) {
            showAlert(alertBox, err.message);
        }
    }

    async function loadCodeDrafts() {
        try {
            const drafts = await api('/api/placement/code/drafts');
            const list = $('codeDraftList');
            list.replaceChildren();
            if (!drafts.length) return empty(list, 'No saved drafts yet.');
            drafts.forEach(draft => {
                const details = document.createElement('details');
                details.className = 'placement-card';
                details.appendChild(node('summary', '', draft.title + ' · ' + formatDateTime(draft.savedAt)));
                const pre = node('pre', 'code-preview', draft.sourceCode);
                details.appendChild(pre);
                const remove = node('button', 'btn danger small', 'Delete draft');
                remove.type = 'button';
                remove.addEventListener('click', async () => {
                    try {
                        await api('/api/placement/code/drafts/' + draft.id, { method: 'DELETE' });
                        await loadCodeDrafts();
                    } catch (err) {
                        showAlert(alertBox, err.message);
                    }
                });
                details.appendChild(remove);
                list.appendChild(details);
            });
        } catch (err) {
            showAlert(alertBox, err.message);
        }
    }

    function initInterview() {
        const round = $('interviewRound');
        round.addEventListener('change', loadInterviewQuestions);
        $('interviewForm').addEventListener('submit', saveInterviewAnswer);
        $('voiceInput').addEventListener('click', captureVoiceAnswer);
        loadInterviewQuestions();
        loadInterviewHistory();
    }

    async function loadInterviewQuestions() {
        try {
            const questions = await api('/api/placement/interview/questions?roundType='
                + encodeURIComponent($('interviewRound').value));
            const select = $('interviewQuestion');
            select.replaceChildren();
            questions.forEach(question => {
                const option = node('option', '', 'Question ' + (question.id + 1));
                option.value = question.id;
                select.appendChild(option);
            });
            select.onchange = () => showInterviewPrompt(questions);
            showInterviewPrompt(questions);
        } catch (err) {
            showAlert(alertBox, err.message);
        }
    }

    function showInterviewPrompt(questions) {
        const selected = questions.find(question => question.id === Number($('interviewQuestion').value))
            || questions[0];
        $('interviewPrompt').textContent = selected ? selected.prompt : 'No questions available.';
    }

    async function saveInterviewAnswer(event) {
        event.preventDefault();
        const form = event.currentTarget;
        if (!form.reportValidity()) return;
        const fields = new FormData(form);
        try {
            const result = await api('/api/placement/interview/answers', {
                method: 'POST',
                body: {
                    roundType: fields.get('roundType'),
                    questionId: Number(fields.get('questionId')),
                    answer: fields.get('answer').trim()
                }
            });
            const output = $('interviewResult');
            output.replaceChildren(node('article', 'placement-card',
                'Practice rubric score: ' + result.practiceScore + '/100 · ' + result.feedback));
            form.elements.answer.value = '';
            await loadInterviewHistory();
        } catch (err) {
            showAlert(alertBox, err.message);
        }
    }

    function captureVoiceAnswer() {
        if (interviewRecognition) {
            try {
                interviewRecognition.stop();
            } catch (error) {
                const message = error.name === 'InvalidStateError'
                    ? 'Voice input is already stopping. Wait a moment and try again.'
                    : 'Could not stop voice input. Try again.';
                showAlert(alertBox, message);
            }
            return;
        }

        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        if (!SpeechRecognition) {
            showAlert(alertBox, 'Voice input needs a browser with speech recognition support, such as Chrome or Edge. You can type your answer instead.');
            return;
        }
        if (!window.isSecureContext) {
            showAlert(alertBox, 'Voice input requires a secure connection (HTTPS or localhost). You can type your answer instead.');
            return;
        }
        if (interviewRecognition) return;

        const recognition = new SpeechRecognition();
        const button = $('voiceInput');
        interviewRecognition = recognition;
        recognition.lang = navigator.language || 'en-US';
        recognition.interimResults = true;
        recognition.continuous = true;
        const answer = $('interviewForm').elements.answer;
        const originalAnswer = answer.value;
        let receivedTranscript = false;
        let receivedError = false;
        recognition.onstart = () => {
            button.textContent = 'Stop listening';
            showAlert(alertBox, 'Listening... Speak your answer, then select Stop listening.');
        };
        recognition.onresult = event => {
            const transcript = Array.from(event.results)
                .map(result => result[0].transcript.trim())
                .filter(Boolean)
                .join(' ');
            if (transcript) {
                const separator = originalAnswer && !/\s$/.test(originalAnswer) ? ' ' : '';
                answer.value = originalAnswer + separator + transcript;
                receivedTranscript = true;
            }
        };
        recognition.onerror = event => {
            receivedError = true;
            const messages = {
                'audio-capture': 'No microphone was found. Check your microphone and try again.',
                'language-not-supported': 'Speech recognition does not support your browser language.',
                'no-speech': 'No speech was detected. Try again and speak after listening starts.',
                'not-allowed': 'Microphone access was blocked. Allow microphone access in your browser settings.',
                'service-not-allowed': 'Your browser blocked its speech recognition service.',
                network: 'The speech recognition service could not be reached. Check your connection and try again.'
            };
            showAlert(alertBox, messages[event.error] || 'Voice capture was interrupted. You can type your answer instead.');
        };
        recognition.onend = () => {
            interviewRecognition = null;
            button.disabled = false;
            button.textContent = 'Use voice input';
            if (receivedTranscript) {
                showAlert(alertBox, 'Voice input added to your answer.', 'success');
            } else if (!receivedError) {
                showAlert(alertBox, 'No speech was recognized. Check your microphone and try speaking again.');
            }
        };
        try {
            recognition.start();
        } catch (error) {
            interviewRecognition = null;
            button.disabled = false;
            button.textContent = 'Use voice input';
            const message = error.name === 'NotAllowedError' || error.name === 'SecurityError'
                ? 'Microphone access was blocked. Allow microphone access in your browser settings.'
                : 'Could not start voice input. Check microphone permission and try again.';
            showAlert(alertBox, message);
        }
    }

    async function loadInterviewHistory() {
        try {
            const history = await api('/api/placement/interview/history');
            const list = $('interviewHistory');
            list.replaceChildren();
            if (!history.length) return empty(list, 'No interview answers saved yet.');
            history.forEach(result => list.appendChild(node('article', 'placement-card',
                result.roundType + ' · ' + result.practiceScore + '/100 · '
                + result.question + ' · ' + formatDateTime(result.createdAt))));
        } catch (err) {
            showAlert(alertBox, err.message);
        }
    }

    function initRoadmap() {
        $('roadmapForm').addEventListener('submit', saveRoadmap);
        loadRoadmap();
    }

    async function loadRoadmap() {
        try {
            renderRoadmap(await api('/api/placement/roadmap'));
        } catch (err) {
            if (!err.message.includes('Create a roadmap')) showAlert(alertBox, err.message);
        }
    }

    async function saveRoadmap(event) {
        event.preventDefault();
        const form = event.currentTarget;
        if (!form.reportValidity()) return;
        const fields = new FormData(form);
        try {
            const result = await api('/api/placement/roadmap', {
                method: 'PUT',
                body: {
                    targetRole: fields.get('targetRole').trim(),
                    weeks: Number(fields.get('weeks')),
                    weakAreas: fields.get('weakAreas').split(',').map(area => area.trim()).filter(Boolean)
                }
            });
            renderRoadmap(result);
            showAlert(alertBox, 'Roadmap generated and saved. Practice results can refresh weak areas.', 'success');
        } catch (err) {
            showAlert(alertBox, err.message);
        }
    }

    function renderRoadmap(roadmap) {
        const form = $('roadmapForm').elements;
        form.targetRole.value = roadmap.targetRole;
        form.weeks.value = roadmap.weeks;
        form.weakAreas.value = roadmap.weakAreas.join(', ');
        const container = $('roadmapPlan');
        container.replaceChildren();
        roadmap.plan.forEach(week => {
            const card = node('article', 'placement-card');
            card.append(node('h3', '', 'Week ' + week.week + ' · ' + week.focus));
            appendList(card, 'Tasks', week.tasks);
            container.appendChild(card);
        });
    }

    async function loadDrives() {
        try {
            const [drives, notifications] = await Promise.all([
                api('/api/placement/drives'),
                api('/api/placement/notifications')
            ]);
            renderDrives(drives, $('driveList'));
            const alerts = $('driveAlerts');
            alerts.replaceChildren();
            if (!notifications.length) empty(alerts, 'No registration deadlines are due in the next 14 days.');
            notifications.forEach(item => alerts.appendChild(node('article', 'placement-card',
                item.message + ' · ' + formatDate(item.deadline))));
        } catch (err) {
            showAlert(alertBox, err.message);
        }
    }

    function renderDrives(drives, container) {
        container.replaceChildren();
        if (!drives.length) return empty(container, 'No upcoming placement drives have been published.');
        drives.forEach(drive => {
            const card = node('article', 'placement-card');
            card.append(node('h3', '', drive.companyName + ' · ' + drive.roleTitle));
            card.append(node('p', '', 'Drive date: ' + formatDate(drive.driveDate)
                + ' · Registration deadline: ' + formatDate(drive.registrationDeadline)));
            if (drive.details) card.append(node('p', '', drive.details));
            if (drive.registrationUrl) card.append(link(drive.registrationUrl, 'Registration details'));
            container.appendChild(card);
        });
    }

    function initResourceLibrary() {
        let allResources = [];
        const filter = $('resourceFilter');
        filter.addEventListener('input', () => renderResources(allResources, filter.value));
        api('/api/placement/resources').then(resources => {
            allResources = resources;
            renderResources(allResources, '');
        }).catch(err => showAlert(alertBox, err.message));
    }

    function renderResources(resources, filter) {
        const needle = filter.trim().toLowerCase();
        const visible = resources.filter(resource =>
            (resource.title + ' ' + resource.category + ' ' + resource.description + ' '
                + resource.tags.join(' ')).toLowerCase().includes(needle));
        const list = $('resourceList');
        list.replaceChildren();
        if (!visible.length) return empty(list, 'No resources match this search.');
        visible.forEach(resource => {
            const card = node('article', 'placement-card');
            card.append(node('h3', '', resource.title));
            card.append(node('span', 'paper-subject-label', resource.category));
            if (resource.description) card.append(node('p', '', resource.description));
            appendList(card, 'Tags', resource.tags);
            card.append(link(resource.url, 'Open resource'));
            list.appendChild(card);
        });
    }

    async function readResponse(response) {
        let data;
        try {
            data = await response.json();
        } catch {
            data = null;
        }
        if (!response.ok) {
            throw new Error(data && data.message ? data.message : 'Resume request failed (' + response.status + ')');
        }
        return data;
    }

    function appendList(container, label, values) {
        if (!values || !values.length) return;
        const wrapper = node('p', '', label + ': ');
        wrapper.appendChild(node('span', 'section-hint', values.join(', ')));
        container.appendChild(wrapper);
    }

    function link(url, label) {
        const anchor = node('a', 'paper-title', label);
        anchor.href = url;
        anchor.target = '_blank';
        anchor.rel = 'noopener noreferrer';
        return anchor;
    }

    function node(tag, className, text) {
        const element = document.createElement(tag);
        if (className) element.className = className;
        if (text !== undefined) element.textContent = text;
        return element;
    }

    function empty(container, message) {
        container.replaceChildren(node('p', 'empty-state', message));
    }

    function formatDate(date) {
        return new Date(date + 'T00:00:00').toLocaleDateString(undefined, {
            month: 'short', day: 'numeric', year: 'numeric'
        });
    }

    function formatDateTime(value) {
        return new Date(value).toLocaleString();
    }
})();
