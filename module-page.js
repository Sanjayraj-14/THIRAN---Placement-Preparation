/* Renders the content for each dedicated academic module preview. */
(function () {
    const MODULES = {
        'semester-prep': {
            number: 'MODULE 14',
            title: 'Semester exam preparation',
            summary: 'Plan semester revision with subject-level syllabus progress, exam dates, and a timetable-aware study plan.',
            features: [
                'Track syllabus completion unit by unit for each subject.',
                'Organize previous-year question papers and highlight questions from repeated topics.',
                'See a countdown for each exam on your timetable.',
                'Generate a day-by-day revision schedule from your exam timetable.'
            ]
        },
        'cie-tracking': {
            number: 'MODULE 15',
            title: 'CIE management & tracking',
            summary: 'Keep internal assessment marks and attendance together, then understand what to improve before semester exams.',
            features: [
                'Record CIE-1, CIE-2, assignments, lab marks, and attendance by subject.',
                'Calculate total internal marks for each subject.',
                'Estimate the semester exam marks needed to reach a target grade.',
                'Flag weak subjects so they are easier to prioritize.'
            ]
        },
        'study-assistant': {
            number: 'MODULE 16',
            title: 'AI study assistant',
            summary: 'Turn course material into focused revision resources and ask questions about subject topics.',
            features: [
                'Upload notes or a syllabus PDF.',
                'Create summaries, short notes, and flashcards from study material.',
                'Generate MCQ, 2-mark, and 10-mark practice questions.',
                'Ask doubts about a subject topic.'
            ]
        },
        'mock-tests': {
            number: 'MODULE 17',
            title: 'Subject mock tests',
            summary: 'Practice for CIE and semester exams with focused unit tests or full-subject tests.',
            features: [
                'Choose unit-wise practice or a full-subject mock test.',
                'Practice with tests aligned to CIE and semester exam preparation.',
                'Get an instant score after completing a test.',
                'Review a weak-topic report to guide your next study session.'
            ]
        },
        'academic-analytics': {
            number: 'MODULE 18',
            title: 'Academic performance analytics',
            summary: 'See academic progress over time and spot subjects or attendance trends that need attention.',
            features: [
                'Chart CGPA and SGPA trends across semesters.',
                'Review subject-wise performance and attendance.',
                'Estimate CGPA using current CIE marks.',
                'Feed weak academic subjects into a personalized placement roadmap.'
            ]
        },
        'faculty-panel': {
            number: 'MODULE 19',
            title: 'Faculty CIE panel',
            summary: 'A planned faculty workspace for sharing CIE information and viewing class-wide academic progress.',
            features: [
                'Upload CIE schedules, marks, notes, and assignments.',
                'Review class-wide performance by subject.',
                'Identify students whose attendance is low.',
                'Share timely academic updates with students.'
            ]
        },
        'academic-alerts': {
            number: 'MODULE 20',
            title: 'Academic alerts & reminders',
            summary: 'Keep important academic dates visible and get reminders when attendance or marks need attention.',
            features: [
                'Receive reminders for CIE dates, assignment deadlines, and exams.',
                'Flag low attendance and low marks.',
                'Show alerts inside the portal.',
                'Send notifications by email when available.'
            ]
        }
    };

    const user = requireRole('STUDENT');
    if (!user) return;

    const $ = id => document.getElementById(id);
    const module = MODULES[document.body.dataset.module];
    if (!module) {
        showAlert($('alert'), 'This module page is not configured.');
        return;
    }

    initLayout(user);
    $('welcome').textContent = 'Hi, ' + user.fullName;
    $('sidebar').addEventListener('click', event => {
        if (event.target.closest('#logoutBtn')) logout();
    });

    document.title = module.title + ' | THIRAN';
    $('moduleTopTitle').textContent = module.title;
    $('moduleNumber').textContent = module.number;
    $('moduleTitle').textContent = module.title;
    $('moduleSummary').textContent = module.summary;
    $('moduleConnection').textContent =
        'Academic CGPA is planned to feed the placement eligibility checker. Core subjects such as DBMS, OS, CN, and OOPs can also support interview preparation.';

    const featureList = $('moduleFeatures');
    module.features.forEach(feature => {
        const item = document.createElement('li');
        item.textContent = feature;
        featureList.appendChild(item);
    });
})();
