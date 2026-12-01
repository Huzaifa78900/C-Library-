(function () {
    var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var $ = function (id) { return document.getElementById(id); };
    var root = location.pathname.replace(/\/Account\/.*$/i, '');
    var booksUrl = (root || '') + '/Books';

    /* Already signed in? Go straight to the library. */
    if (BS.session() && !/signedout/.test(location.search)) { location.replace(booksUrl); return; }

    function safeReturnUrl() {
        var r = new URLSearchParams(location.search).get('returnUrl');
        return r && r.charAt(0) === '/' && r.charAt(1) !== '/' && !/Account/i.test(r) ? r : booksUrl;
    }

    function showError(msg) {
        var box = $('authAlert'); if (!box) return;
        box.textContent = msg; box.classList.remove('d-none');
        var card = $('authCard');
        card.classList.remove('shake'); void card.offsetWidth; card.classList.add('shake');
    }
    function setBusy(busy) {
        var btn = $('submitBtn');
        btn.disabled = busy;
        btn.querySelector('.spinner-border').classList.toggle('d-none', !busy);
        btn.querySelector('.btn-label').textContent = busy ? 'Please wait' : btn.getAttribute('data-label');
    }
    var submitBtn = $('submitBtn');
    if (submitBtn) submitBtn.setAttribute('data-label', submitBtn.querySelector('.btn-label').textContent);

    if (/signedout/.test(location.search) && $('authAlert')) {
        var a = $('authAlert'); a.className = 'alert alert-info'; a.textContent = 'You have been signed out.';
    }

    /* Show / hide password */
    document.querySelectorAll('[data-toggle-password]').forEach(function (b) {
        b.addEventListener('click', function () {
            var input = $(b.getAttribute('data-toggle-password'));
            var show = input.type === 'password';
            input.type = show ? 'text' : 'password';
            b.innerHTML = '<i class="bi ' + (show ? 'bi-eye-slash' : 'bi-eye') + '"></i>';
        });
    });

    var isEmail = function (v) { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v); };
    function mark(input, ok) { input.classList.toggle('is-invalid', !ok); input.classList.toggle('is-valid', ok && input.value !== ''); return ok; }

    /* ---------- LOGIN ---------- */
    var loginForm = $('loginForm');
    if (loginForm) {
        loginForm.addEventListener('submit', async function (e) {
            e.preventDefault();
            $('authAlert').classList.add('d-none');
            var ok = mark($('email'), isEmail($('email').value.trim()));
            ok = mark($('password'), $('password').value.length > 0) && ok;
            if (!ok) return;

            setBusy(true);
            await new Promise(function (r) { setTimeout(r, 500); }); // short delay so the loading state is visible
            var res = await BS.login($('email').value, $('password').value, $('remember').checked);
            if (!res.ok) { setBusy(false); showError(res.error); return; }
            sessionStorage.setItem('bs_welcome', '1');
            location.href = safeReturnUrl();
        });

        $('demoBtn').addEventListener('click', async function () {
            await BS.ensureDemo();
            $('email').value = 'demo@bookshelf.com';
            $('password').value = 'Demo@123';
            loginForm.requestSubmit();
        });
    }

    /* ---------- SIGNUP ---------- */
    var signupForm = $('signupForm');
    if (signupForm) {
        var pw = $('password'), bar = $('strengthBar'), txt = $('strengthText');
        function strength(v) {
            var s = 0;
            if (v.length >= 8) s++;
            if (v.length >= 12) s++;
            if (/[a-z]/.test(v) && /[A-Z]/.test(v)) s++;
            if (/\d/.test(v)) s++;
            if (/[^A-Za-z0-9]/.test(v)) s++;
            return Math.min(s, 4);
        }
        pw.addEventListener('input', function () {
            var s = pw.value ? strength(pw.value) : -1;
            var labels = ['Weak', 'Fair', 'Good', 'Strong', 'Excellent'];
            var colors = ['#dc3545', '#fd7e14', '#ffc107', '#20c997', '#198754'];
            bar.style.width = s < 0 ? '0%' : ((s + 1) * 20) + '%';
            bar.style.background = s < 0 ? 'transparent' : colors[s];
            txt.textContent = s < 0 ? 'Password strength' : labels[s];
        });

        signupForm.addEventListener('submit', async function (e) {
            e.preventDefault();
            $('authAlert').classList.add('d-none');
            var ok = mark($('name'), $('name').value.trim().length >= 2);
            ok = mark($('email'), isEmail($('email').value.trim())) && ok;
            ok = mark(pw, pw.value.length >= 8) && ok;
            ok = mark($('confirm'), $('confirm').value === pw.value && pw.value !== '') && ok;
            $('terms').classList.toggle('is-invalid', !$('terms').checked);
            ok = $('terms').checked && ok;
            if (!ok) return;

            setBusy(true);
            await new Promise(function (r) { setTimeout(r, 600); });
            var res = await BS.register($('name').value, $('email').value, pw.value);
            if (!res.ok) { setBusy(false); showError(res.error); return; }
            sessionStorage.setItem('bs_welcome', '1');
            location.href = booksUrl;
        });
    }

    /* ---------- Typewriter ---------- */
    var typed = $('typed');
    var phrases = ['Track every book you own.', 'Rate, favourite and revisit.', 'Search by title or author.', 'Export your list any time.'];
    if (typed) {
        if (reduce) { typed.textContent = phrases[0]; }
        else {
            var pi = 0, ci = 0, del = false;
            (function tick() {
                var p = phrases[pi];
                typed.textContent = p.slice(0, ci);
                var wait = del ? 28 : 55;
                if (!del && ci === p.length) { del = true; wait = 1600; }
                else if (del && ci === 0) { del = false; pi = (pi + 1) % phrases.length; wait = 350; }
                else { ci += del ? -1 : 1; }
                setTimeout(tick, wait);
            })();
        }
    }

    /* ---------- Floating books canvas ---------- */
    var c = $('bgCanvas');
    if (c) {
        var ctx = c.getContext('2d'), w = 0, h = 0, dpr = Math.min(window.devicePixelRatio || 1, 2);
        var colors = ['#e09f3e', '#3a86a8', '#c8553d', '#6a994e', '#8d6fb8', '#f2cc8f'];
        var mouse = { x: -9999, y: -9999 }, books = [];

        function make(initial) {
            var s = 14 + Math.random() * 24;
            return {
                x: Math.random() * w, y: initial ? Math.random() * h : h + 90,
                w: s, h: s * (2 + Math.random() * 1.3), rot: Math.random() * 6.28, vr: (Math.random() - 0.5) * 0.01,
                vx: (Math.random() - 0.5) * 0.25, vy: -(0.18 + Math.random() * 0.5),
                color: colors[Math.floor(Math.random() * colors.length)], a: 0.16 + Math.random() * 0.3
            };
        }
        function resize() {
            w = window.innerWidth; h = window.innerHeight;
            c.width = w * dpr; c.height = h * dpr; c.style.width = w + 'px'; c.style.height = h + 'px';
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            var n = Math.round(Math.min(44, Math.max(16, (w * h) / 40000)));
            books = Array.from({ length: n }, function () { return make(true); });
            draw();
        }
        function rrect(x, y, bw, bh, r) {
            ctx.beginPath();
            if (ctx.roundRect) ctx.roundRect(x, y, bw, bh, r); else ctx.rect(x, y, bw, bh);
        }
        function draw() {
            ctx.clearRect(0, 0, w, h);
            books.forEach(function (b) {
                ctx.save();
                ctx.translate(b.x, b.y); ctx.rotate(b.rot);
                ctx.globalAlpha = b.a; ctx.fillStyle = b.color;
                rrect(-b.w / 2, -b.h / 2, b.w, b.h, 3); ctx.fill();
                ctx.globalAlpha = b.a * 1.6; ctx.fillStyle = '#ffffff';
                ctx.fillRect(-b.w / 2 + 3, -b.h / 2 + 7, b.w - 6, 2);
                ctx.fillRect(-b.w / 2 + 3, -b.h / 2 + 12, b.w - 6, 1.5);
                ctx.restore();
            });
        }
        function frame() {
            books.forEach(function (b, i) {
                var dx = b.x - mouse.x, dy = b.y - mouse.y, d = Math.sqrt(dx * dx + dy * dy);
                if (d < 150 && d > 0) { var f = (150 - d) * 0.035; b.x += (dx / d) * f; b.y += (dy / d) * f; b.rot += 0.02 * (dx > 0 ? 1 : -1); }
                b.x += b.vx; b.y += b.vy; b.rot += b.vr;
                if (b.y < -100 || b.x < -100 || b.x > w + 100) books[i] = make(false);
            });
            draw();
            requestAnimationFrame(frame);
        }
        window.addEventListener('resize', resize);
        window.addEventListener('pointermove', function (e) { mouse.x = e.clientX; mouse.y = e.clientY; });
        window.addEventListener('pointerleave', function () { mouse.x = mouse.y = -9999; });
        resize();
        if (!reduce) requestAnimationFrame(frame);
    }
})();
