(function () {
    var root = document.documentElement;
    var toggle = document.querySelector('.sidebar-toggle');

    function onHome() {
        var path = location.pathname.replace(/\/+$/, '') || '/';
        return path === '/';
    }

    function showBrowse(show) {
        root.classList.toggle('is-browse', show);
        if (onHome()) {
            history.replaceState(null, '', show ? '#posts' : location.pathname);
        }
    }

    document.addEventListener('click', function (event) {
        var browse = event.target.closest('.js-show-index');
        if (browse) {
            if (onHome()) {
                event.preventDefault();
                showBrowse(true);
                window.scrollTo({top: 0, behavior: 'smooth'});
            }
            return;
        }

        var latest = event.target.closest('.js-show-latest');
        if (latest && onHome() && root.classList.contains('is-browse')) {
            event.preventDefault();
            showBrowse(false);
            window.scrollTo({top: 0, behavior: 'smooth'});
        }
    });

    function jumpTop(event) {
        if (!event.target.closest('.js-jump-top')) {
            return;
        }
        event.preventDefault();
        window.scrollTo({top: 0, behavior: 'smooth'});
    }

    document.addEventListener('click', jumpTop);
    document.addEventListener('keydown', function (event) {
        if (event.key !== 'Enter' && event.key !== ' ') {
            return;
        }
        jumpTop(event);
    });

    document.querySelectorAll('.pagination').forEach(function (nav) {
        var total = parseInt(nav.getAttribute('data-pages'), 10);
        var current = parseInt(nav.getAttribute('data-page'), 10);
        var template = nav.getAttribute('data-template') || '';
        var slot = nav.querySelector('.page-nums');
        var firstPage = template.replace(/\/page\/999\/?$/, '/');
        var firstPath = firstPage;

        try {
            firstPath = firstPage.indexOf('http') === 0 ? new URL(firstPage).pathname : firstPage;
        } catch (error) {
            firstPath = firstPage;
        }

        var indexList = firstPath === '/' || firstPath === '';

        if (!slot || !total || template.indexOf('999') === -1) {
            return;
        }

        if (indexList) {
            nav.querySelectorAll('a.newer-posts, a.older-posts').forEach(function (link) {
                if (link.getAttribute('href') === '/' || link.getAttribute('href') === firstPage) {
                    link.setAttribute('href', '/#posts');
                }
            });
        }

        if (total < 4) {
            return;
        }

        for (var number = 1; number <= total; number++) {
            var href = number === 1
                ? (indexList ? '/#posts' : firstPage)
                : template.replace('999', String(number));
            var item;

            if (number === current) {
                item = document.createElement('span');
                item.setAttribute('aria-current', 'page');
            } else {
                item = document.createElement('a');
                item.href = href;
            }

            item.className = 'page-num' + (number === current ? ' is-current' : '');
            item.textContent = String(number);
            slot.appendChild(item);
        }
    });

    function paintSearch(frame) {
        if (!frame || !window.matchMedia('(prefers-color-scheme: dark)').matches) {
            return true;
        }
        var doc;
        try {
            doc = frame.contentDocument;
        } catch (error) {
            return false;
        }
        if (!doc || !doc.head) {
            return false;
        }
        if (!doc.getElementById('gw-search-scheme')) {
            var style = doc.createElement('style');
            style.id = 'gw-search-scheme';
            style.textContent = 'html{color-scheme:dark;background:transparent}[role="dialog"]{color-scheme:light;color:#15171a}[role="dialog"] input,[role="dialog"] textarea{color-scheme:light;color:#15171a}';
            doc.head.appendChild(style);
        }
        return true;
    }

    function watchSearch(node) {
        var timer = 0;
        var seenFrame = false;

        function ready(frame) {
            if (!frame) {
                return false;
            }
            try {
                return !!(frame.contentDocument && frame.contentDocument.querySelector('[role="dialog"]'));
            } catch (error) {
                return false;
            }
        }

        function sync() {
            var frame = node.querySelector('iframe');
            if (!frame) {
                node.classList.remove('is-ready');
                if (seenFrame) {
                    document.documentElement.classList.remove('is-search-pending');
                    seenFrame = false;
                }
                if (timer) {
                    window.clearInterval(timer);
                    timer = 0;
                }
                return;
            }
            seenFrame = true;
            var open = ready(frame) && paintSearch(frame);
            node.classList.toggle('is-ready', open);
            document.documentElement.classList.toggle('is-search-pending', !open);
            if (!timer) {
                timer = window.setInterval(sync, 16);
            }
        }

        new MutationObserver(sync).observe(node, {childList: true, subtree: true});
        sync();
    }

    function attachSearch() {
        var node = document.getElementById('sodo-search-root');
        if (!node || node.dataset.searchReady) {
            return;
        }
        node.dataset.searchReady = '1';
        watchSearch(node);
    }

    attachSearch();
    new MutationObserver(attachSearch).observe(document.body, {childList: true});

    document.addEventListener('click', function (event) {
        if (!event.target.closest('[data-ghost-search]')) {
            return;
        }
        document.documentElement.classList.add('is-search-pending');
        window.setTimeout(function () {
            var root = document.getElementById('sodo-search-root');
            if (!root || !root.querySelector('iframe')) {
                document.documentElement.classList.remove('is-search-pending');
            }
        }, 1500);
    });

    if (!toggle) {
        return;
    }

    function setSidebar(open) {
        document.body.classList.toggle('sidebar-open', open);
        toggle.classList.remove('is-hover');
        toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
        toggle.setAttribute('aria-label', open ? 'Close sidebar' : 'Open sidebar');
    }

    toggle.addEventListener('click', function () {
        setSidebar(!document.body.classList.contains('sidebar-open'));
    });

    toggle.addEventListener('keydown', function (event) {
        if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            setSidebar(!document.body.classList.contains('sidebar-open'));
        }
    });

    toggle.addEventListener('mouseenter', function () {
        if (!document.body.classList.contains('sidebar-open')) {
            toggle.classList.add('is-hover');
        }
    });

    toggle.addEventListener('mouseleave', function () {
        toggle.classList.remove('is-hover');
    });
})();
