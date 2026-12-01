/*
 * Bookshelf client library (localStorage based)
 * Keys:  bs_users   -> registered accounts (password stored as a salted SHA-256 hash)
 *        bs_session -> current signed-in user
 *        bs_theme   -> "light" | "dark"
 *        bs_view    -> "grid" | "list"
 *        bs_favs_<email> -> favourite book ids for that user
 *
 * NOTE: localStorage lives in the browser, so this is a learning/demo setup.
 * Real applications should use server-side auth such as ASP.NET Core Identity.
 */
window.BS = (function () {
    var K = { users: 'bs_users', session: 'bs_session', theme: 'bs_theme', view: 'bs_view', favs: 'bs_favs_' };

    function read(key, fallback) {
        try { var v = localStorage.getItem(key); return v ? JSON.parse(v) : fallback; }
        catch (e) { return fallback; }
    }
    function write(key, value) {
        try { localStorage.setItem(key, JSON.stringify(value)); return true; }
        catch (e) { return false; }
    }

    async function hash(email, password) {
        var text = 'bookshelf:' + email + ':' + password;
        if (window.crypto && crypto.subtle) {
            var buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
            return Array.from(new Uint8Array(buf)).map(function (b) { return b.toString(16).padStart(2, '0'); }).join('');
        }
        var h = 0; for (var i = 0; i < text.length; i++) { h = (h * 31 + text.charCodeAt(i)) | 0; }
        return 'x' + h;
    }

    var norm = function (email) { return (email || '').trim().toLowerCase(); };
    var users = function () { return read(K.users, []); };
    var findUser = function (email) { return users().find(function (u) { return u.email === norm(email); }); };

    function startSession(user, remember) {
        var ttl = remember ? 30 * 24 * 3600 * 1000 : 8 * 3600 * 1000;
        write(K.session, { email: user.email, name: user.name, expires: Date.now() + ttl });
    }

    return {
        session: function () {
            var s = read(K.session, null);
            if (s && s.expires && Date.now() > s.expires) { localStorage.removeItem(K.session); return null; }
            return s;
        },

        async register(name, email, password) {
            email = norm(email);
            if (findUser(email)) return { ok: false, error: 'An account with this email already exists. Try signing in.' };
            var list = users();
            var user = { name: name.trim(), email: email, hash: await hash(email, password), created: new Date().toISOString() };
            list.push(user);
            if (!write(K.users, list)) return { ok: false, error: 'Your browser blocked local storage, so the account could not be saved.' };
            startSession(user, true);
            return { ok: true, user: user };
        },

        async login(email, password, remember) {
            var user = findUser(email);
            if (!user || user.hash !== await hash(norm(email), password)) {
                return { ok: false, error: 'Incorrect email or password.' };
            }
            startSession(user, remember);
            return { ok: true, user: user };
        },

        // Creates the demo account the first time it is needed
        async ensureDemo() {
            if (!findUser('demo@bookshelf.com')) {
                var list = users();
                list.push({ name: 'Demo Reader', email: 'demo@bookshelf.com', hash: await hash('demo@bookshelf.com', 'Demo@123'), created: new Date().toISOString() });
                write(K.users, list);
            }
        },

        logout: function () { localStorage.removeItem(K.session); },

        // Theme
        theme: function () { return localStorage.getItem(K.theme) || 'light'; },
        setTheme: function (t) { localStorage.setItem(K.theme, t); document.documentElement.setAttribute('data-bs-theme', t); },

        // View mode
        view: function () { return localStorage.getItem(K.view) || 'grid'; },
        setView: function (v) { localStorage.setItem(K.view, v); },

        // Favourites (per user)
        favs: function () { var s = this.session(); return s ? read(K.favs + s.email, []) : []; },
        toggleFav: function (id) {
            var s = this.session(); if (!s) return false;
            var list = read(K.favs + s.email, []);
            var i = list.indexOf(id);
            if (i >= 0) list.splice(i, 1); else list.push(id);
            write(K.favs + s.email, list);
            return i < 0; // true when it is now a favourite
        },

        // Small toast helper
        toast: function (message, type) {
            var host = document.getElementById('toastHost'); if (!host || !window.bootstrap) return;
            var el = document.createElement('div');
            el.className = 'toast align-items-center text-bg-' + (type || 'dark') + ' border-0';
            el.setAttribute('role', 'status');
            el.innerHTML = '<div class="d-flex"><div class="toast-body"></div>' +
                '<button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast" aria-label="Close"></button></div>';
            el.querySelector('.toast-body').textContent = message;
            host.appendChild(el);
            var t = new bootstrap.Toast(el, { delay: 3000 });
            el.addEventListener('hidden.bs.toast', function () { el.remove(); });
            t.show();
        }
    };
})();
