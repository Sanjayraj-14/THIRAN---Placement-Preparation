/* Login and student registration on index.html. */
(function () {
    const alertBox = document.getElementById('alert');
    const loginForm = document.getElementById('loginForm');
    const registerForm = document.getElementById('registerForm');
    const tabLogin = document.getElementById('tabLogin');
    const tabRegister = document.getElementById('tabRegister');

    const existing = Auth.user();
    if (Auth.token() && existing) {
        redirectByRole(existing.role);
        return;
    }

    function redirectByRole(role) {
        location.href = role === 'ADMIN' ? 'admin.html' : 'dashboard.html';
    }

    function showTab(isLogin) {
        loginForm.hidden = !isLogin;
        registerForm.hidden = isLogin;
        tabLogin.classList.toggle('active', isLogin);
        tabRegister.classList.toggle('active', !isLogin);
        hideAlert(alertBox);
    }

    tabLogin.addEventListener('click', () => showTab(true));
    tabRegister.addEventListener('click', () => showTab(false));

    loginForm.addEventListener('submit', async (event) => {
        event.preventDefault();
        hideAlert(alertBox);
        const form = new FormData(loginForm);
        try {
            const data = await api('/api/auth/login', {
                method: 'POST',
                body: { email: form.get('email'), password: form.get('password') }
            });
            Auth.save(data.token, data.user);
            redirectByRole(data.user.role);
        } catch (err) {
            showAlert(alertBox, err.message);
        }
    });

    registerForm.addEventListener('submit', async (event) => {
        event.preventDefault();
        hideAlert(alertBox);
        const form = new FormData(registerForm);
        try {
            const data = await api('/api/auth/register', {
                method: 'POST',
                body: {
                    fullName: form.get('fullName'),
                    email: form.get('email'),
                    password: form.get('password')
                }
            });
            Auth.save(data.token, data.user);
            redirectByRole(data.user.role);
        } catch (err) {
            showAlert(alertBox, err.message);
        }
    });
})();
