/* Builds the sidebar navigation and top bar shared by the dashboard and admin pages. */
(function () {
    const STUDENT_GROUPS = [
        {
            label: 'Workspace',
            links: [
                { href: 'dashboard.html', icon: '🏠', label: 'Dashboard' }
            ]
        },
        {
            label: 'Placement prep',
            links: [
                { href: 'prep-kits.html', icon: '🏢', label: 'Company prep kits' },
                { href: 'resume-tools.html', icon: '📄', label: 'Resume analyzer & builder' },
                { href: 'aptitude-coding.html', icon: '⌨️', label: 'Aptitude & coding practice' },
                { href: 'mock-interview.html', icon: '🎤', label: 'Mock interview' },
                { href: 'roadmap.html', icon: '🧭', label: 'Personalized roadmap' },
                { href: 'drive-calendar.html', icon: '📅', label: 'Drive calendar' },
                { href: 'resource-library.html', icon: '📚', label: 'Resource library' },
                { href: 'dashboard.html#profile', icon: '👤', label: 'My profile' },
                { href: 'dashboard.html#readiness', icon: '📈', label: 'Readiness' },
                { href: 'dashboard.html#eligibility', icon: '🎯', label: 'Eligibility' }
            ]
        },
        {
            label: 'Academic support',
            links: [
                { href: 'semester-prep.html', icon: '🗓️', label: 'Semester prep' },
                { href: 'cie-tracking.html', icon: '📝', label: 'CIE tracking', planned: true },
                { href: 'study-assistant.html', icon: '✨', label: 'Study assistant', planned: true },
                { href: 'mock-tests.html', icon: '✅', label: 'Subject mock tests', planned: true },
                { href: 'academic-analytics.html', icon: '📊', label: 'Academic analytics', planned: true },
                { href: 'faculty-panel.html', icon: '🎓', label: 'Faculty CIE panel', planned: true },
                { href: 'academic-alerts.html', icon: '🔔', label: 'Academic alerts', planned: true }
            ]
        }
    ];

    const ADMIN_GROUPS = [
        {
            label: 'Placement officer',
            links: [
                { href: 'admin.html', icon: '📊', label: 'Overview' },
                { href: 'admin.html#companies', icon: '🏢', label: 'Companies & prep kits' },
                { href: 'admin.html#drives', icon: '📅', label: 'Placement drives' },
                { href: 'admin.html#questions', icon: '❓', label: 'Question bank' },
                { href: 'admin.html#resources', icon: '📚', label: 'Resource library' }
            ]
        }
    ];

    window.initLayout = function (user) {
        const isAdmin = user.role === 'ADMIN';
        const groups = isAdmin ? ADMIN_GROUPS : STUDENT_GROUPS;
        const current = location.pathname.split('/').pop() || 'index.html';

        const nav = groups.map(group => `
            <section class="nav-group">
                <div class="nav-label">${group.label}</div>
                <nav class="nav" aria-label="${group.label}">
                    ${group.links.map(link => {
                        const [file, anchor] = link.href.split('#');
                        const active = file === current
                            && (anchor ? location.hash === '#' + anchor : !location.hash);
                        return `<a href="${link.href}" class="${active ? 'active' : ''}"${active ? ' aria-current="page"' : ''}>
                            <span class="icon" aria-hidden="true">${link.icon}</span>
                            <span class="nav-copy">${link.label}</span>
                            ${link.planned ? '<span class="nav-state">Planned</span>' : ''}
                        </a>`;
                    }).join('')}
                </nav>
            </section>`).join('');

        const sidebar = document.getElementById('sidebar');
        sidebar.innerHTML = `
            <div class="brand"><span class="brand-icon">🎓</span> THIRAN</div>
            <div class="sidebar-nav">${nav}</div>
            <div class="sidebar-footer">
                <div class="avatar">${escapeHtml(initials(user.fullName))}</div>
                <div class="who">
                    <strong>${escapeHtml(user.fullName)}</strong>
                    <span>${isAdmin ? 'Administrator' : 'Student'}</span>
                </div>
                <button id="logoutBtn" class="btn-logout" type="button">Sign out</button>
            </div>`;

        const toggle = document.getElementById('menuToggle');
        if (toggle) {
            toggle.addEventListener('click', () => sidebar.classList.toggle('open'));
        }
        sidebar.addEventListener('click', event => {
            const link = event.target.closest('a[href]');
            if (!link) return;
            sidebar.classList.remove('open');

            const [file, anchor] = link.getAttribute('href').split('#');
            if (!anchor || file !== current) return;

            event.preventDefault();
            history.replaceState(null, '', '#' + anchor);
            document.getElementById(anchor)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
            sidebar.querySelectorAll('.nav a').forEach(item => {
                const active = item === link;
                item.classList.toggle('active', active);
                if (active) item.setAttribute('aria-current', 'page');
                else item.removeAttribute('aria-current');
            });
        });
    };

    function initials(name) {
        return (name || '?').split(' ').filter(Boolean).slice(0, 2).map(p => p[0].toUpperCase()).join('');
    }
})();
