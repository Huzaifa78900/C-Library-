(function () {
    var session = BS.session();
    if (!session) return; // the layout guard is already redirecting

    /* ---- Signed-in user details ---- */
    var initials = session.name.split(/\s+/).filter(Boolean).slice(0, 2)
        .map(function (p) { return p[0].toUpperCase(); }).join('');
    document.querySelectorAll('[data-user-name]').forEach(function (e) { e.textContent = session.name; });
    document.querySelectorAll('[data-user-email]').forEach(function (e) { e.textContent = session.email; });
    document.querySelectorAll('[data-user-initials]').forEach(function (e) { e.textContent = initials || '?'; });
    document.querySelectorAll('[data-user-first]').forEach(function (e) { e.textContent = session.name.split(' ')[0]; });
    document.querySelectorAll('[data-greeting]').forEach(function (e) {
        var h = new Date().getHours();
        e.textContent = h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening';
    });

    document.querySelectorAll('[data-logout]').forEach(function (b) {
        b.addEventListener('click', function () {
            BS.logout();
            location.href = b.getAttribute('data-login-url') + '?signedout=1';
        });
    });

    /* ---- Welcome toast after sign-in/sign-up ---- */
    if (sessionStorage.getItem('bs_welcome')) {
        sessionStorage.removeItem('bs_welcome');
        BS.toast('Signed in as ' + session.name + '.', 'success');
    }

    /* ---- Server-rendered toasts (TempData) ---- */
    document.querySelectorAll('#toastHost .toast').forEach(function (el) { new bootstrap.Toast(el).show(); });

    /* ---- Theme toggle ---- */
    var themeBtn = document.getElementById('themeToggle');
    function paintThemeIcon() {
        if (themeBtn) themeBtn.innerHTML = BS.theme() === 'dark' ? '<i class="bi bi-sun"></i>' : '<i class="bi bi-moon-stars"></i>';
    }
    if (themeBtn) {
        paintThemeIcon();
        themeBtn.addEventListener('click', function () {
            BS.setTheme(BS.theme() === 'dark' ? 'light' : 'dark');
            paintThemeIcon();
        });
    }

    /* ---- Animated statistic counters ---- */
    var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    document.querySelectorAll('[data-count]').forEach(function (el) {
        var target = parseFloat(el.getAttribute('data-count')) || 0;
        var dec = parseInt(el.getAttribute('data-decimals') || '0', 10);
        var fmt = function (v) { return v.toLocaleString(undefined, { minimumFractionDigits: dec, maximumFractionDigits: dec }); };
        if (reduce) { el.textContent = fmt(target); return; }
        var start = null, dur = 900;
        function step(ts) {
            if (!start) start = ts;
            var p = Math.min((ts - start) / dur, 1), eased = 1 - Math.pow(1 - p, 3);
            el.textContent = fmt(target * eased);
            if (p < 1) requestAnimationFrame(step);
        }
        requestAnimationFrame(step);
    });

    /* ---- Favourites ---- */
    function paintFav(btn, on) {
        btn.classList.toggle('active', on);
        btn.setAttribute('aria-pressed', on ? 'true' : 'false');
        var icon = btn.querySelector('i');
        if (icon) icon.className = 'bi ' + (on ? 'bi-heart-fill' : 'bi-heart') + (btn.classList.contains('fav-btn-lg') ? ' me-1' : '');
        var label = btn.querySelector('span');
        if (label) label.textContent = on ? 'In your favourites' : 'Add to favourites';
    }
    var favs = BS.favs();
    document.querySelectorAll('[data-fav-id]').forEach(function (btn) {
        var id = parseInt(btn.getAttribute('data-fav-id'), 10);
        paintFav(btn, favs.indexOf(id) >= 0);
        btn.addEventListener('click', function () {
            var on = BS.toggleFav(id);
            paintFav(btn, on);
            BS.toast(on ? 'Added to your favourites.' : 'Removed from your favourites.', on ? 'success' : 'secondary');
            applyFavFilter();
        });
    });

    var favOnlyBtn = document.getElementById('favOnly');
    var favOnly = false;
    function applyFavFilter() {
        var cols = document.querySelectorAll('.book-col');
        if (!cols.length) return;
        var list = BS.favs(), shown = 0;
        cols.forEach(function (c) {
            var id = parseInt(c.getAttribute('data-book-id'), 10);
            var hide = favOnly && list.indexOf(id) < 0;
            c.classList.toggle('d-none', hide);
            if (!hide) shown++;
        });
        var none = document.getElementById('noFavs');
        if (none) none.classList.toggle('d-none', !(favOnly && shown === 0));
    }
    if (favOnlyBtn) {
        favOnlyBtn.addEventListener('click', function () {
            favOnly = !favOnly;
            favOnlyBtn.classList.toggle('active', favOnly);
            favOnlyBtn.setAttribute('aria-pressed', favOnly ? 'true' : 'false');
            favOnlyBtn.querySelector('i').className = 'bi ' + (favOnly ? 'bi-heart-fill' : 'bi-heart');
            applyFavFilter();
        });
    }

    /* ---- Grid / list view ---- */
    var grid = document.getElementById('booksGrid');
    function applyView(v) {
        if (grid) grid.classList.toggle('list-view', v === 'list');
        document.querySelectorAll('[data-view]').forEach(function (b) {
            b.classList.toggle('active', b.getAttribute('data-view') === v);
        });
    }
    document.querySelectorAll('[data-view]').forEach(function (b) {
        b.addEventListener('click', function () { BS.setView(b.getAttribute('data-view')); applyView(BS.view()); });
    });
    applyView(BS.view());

    /* ---- Delete modal (shared by Index and Details) ---- */
    var modal = document.getElementById('deleteModal');
    if (modal) {
        modal.addEventListener('show.bs.modal', function (e) {
            var b = e.relatedTarget; if (!b) return;
            document.getElementById('deleteId').value = b.getAttribute('data-id');
            document.getElementById('deleteTitle').textContent = '\u201C' + b.getAttribute('data-title') + '\u201D';
        });
    }

    /* ---- Keyboard shortcut: "/" focuses the search box ---- */
    document.addEventListener('keydown', function (e) {
        var tag = (e.target.tagName || '').toLowerCase();
        if (e.key === '/' && tag !== 'input' && tag !== 'textarea' && tag !== 'select') {
            var s = document.getElementById('searchInput');
            if (s) { e.preventDefault(); s.focus(); s.select(); }
        }
    });
})();
