/* Shared utilities: session storage, API client, and UI helpers. */

const TOKEN_KEY = 'tpp_token';
const USER_KEY = 'tpp_user';

const Auth = {
    token() {
        return localStorage.getItem(TOKEN_KEY);
    },
    user() {
        try {
            return JSON.parse(localStorage.getItem(USER_KEY));
        } catch {
            return null;
        }
    },
    save(token, user) {
        localStorage.setItem(TOKEN_KEY, token);
        localStorage.setItem(USER_KEY, JSON.stringify(user));
    },
    clear() {
        localStorage.removeItem(TOKEN_KEY);
        localStorage.removeItem(USER_KEY);
    }
};

/** Ensures a user is signed in with the expected role, redirecting otherwise. */
function requireRole(role) {
    const user = Auth.user();
    if (!Auth.token() || !user) {
        location.href = 'index.html';
        return null;
    }
    if (role && user.role !== role) {
        location.href = user.role === 'ADMIN' ? 'admin.html' : 'dashboard.html';
        return null;
    }
    return user;
}

function logout() {
    Auth.clear();
    location.href = 'index.html';
}

/** Thin wrapper around fetch that adds JSON handling and the bearer token. */
async function api(path, { method = 'GET', body } = {}) {
    const headers = { Accept: 'application/json' };
    if (body !== undefined) {
        headers['Content-Type'] = 'application/json';
    }
    const token = Auth.token();
    if (token) {
        headers.Authorization = 'Bearer ' + token;
    }

    let res;
    try {
        res = await fetch(path, {
            method,
            headers,
            body: body !== undefined ? JSON.stringify(body) : undefined
        });
    } catch {
        throw new Error('Cannot reach the server. Please check that the application is running.');
    }

    if (res.status === 401 && token && !path.startsWith('/api/auth/')) {
        Auth.clear();
        location.href = 'index.html';
        throw new Error('Your session has expired. Please sign in again.');
    }

    const text = await res.text();
    let data = null;
    if (text) {
        try {
            data = JSON.parse(text);
        } catch {
            data = null;
        }
    }

    if (!res.ok) {
        const message = data && data.errors
            ? Object.values(data.errors).join('; ')
            : (data && data.message) || `Request failed (${res.status})`;
        throw new Error(message);
    }
    return data;
}

function escapeHtml(value) {
    return String(value ?? '').replace(/[&<>"']/g, ch => ({
        '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[ch]));
}

function showAlert(element, message, type = 'error') {
    element.textContent = message;
    element.className = 'alert ' + type;
    element.hidden = false;
}

function hideAlert(element) {
    element.hidden = true;
    element.textContent = '';
}
