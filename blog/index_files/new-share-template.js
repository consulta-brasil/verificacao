(function () {
    var ICON_W      = 42;
    var ICON_GAP    = 8;
    var ICON_STEP   = ICON_W + ICON_GAP; // 50px por ícone
    var EXPANDED_W  = 224;               // 200px + 24px padding (0 12px)
    var STICKY_DELAY = 1000;

    document.querySelectorAll('.single .content .top-share .share-wrapper').forEach(function (wrapper) {
        var shareItems = wrapper.querySelector('.share-items');
        if (!shareItems) return;

        var links = Array.from(shareItems.children); // <a class="share-link">
        var items = Array.from(shareItems.querySelectorAll('.share-item'));
        if (!items.length) return;

        var currentExpanded = null;
        var closeTimer     = null;
        var pointerTimer   = null;

        function initWrapper() {
            var isDesktop = window.innerWidth >= 769;
            var topShare  = wrapper.parentElement;

            if (!isDesktop) {
                wrapper.style.cssText = '';
                if (topShare) topShare.style.justifyContent = '';
                return;
            }

            wrapper.style.cssText = '';
            void wrapper.offsetWidth;

            var iconsW = links.length * ICON_W + Math.max(0, links.length - 1) * ICON_GAP;

            wrapper.style.flex           = '0 0 ' + iconsW + 'px';
            wrapper.style.width          = iconsW + 'px';
            wrapper.style.overflow       = 'visible';
            wrapper.style.clipPath       = 'inset(0 -9999px 0 0)';
            wrapper.style.display        = 'flex';
            wrapper.style.alignItems     = 'center';
            wrapper.style.justifyContent = '';

            if (topShare) topShare.style.justifyContent = 'center';
        }

        function setTransform(val) {
            if (val === (shareItems.style.transform || '')) return;
            clearTimeout(pointerTimer);
            shareItems.style.pointerEvents = 'none';
            shareItems.style.transform = val;
            pointerTimer = setTimeout(function () { shareItems.style.pointerEvents = ''; }, 260);
        }

        function applyShift(idx) {
            var topShare = wrapper.parentElement;
            if (!topShare) return;
            var wrapperStart = wrapper.getBoundingClientRect().left - topShare.getBoundingClientRect().left;
            var overflow     = Math.ceil(idx * ICON_STEP + EXPANDED_W + wrapperStart - topShare.offsetWidth);
            setTransform(overflow > 0 ? 'translateX(' + (-overflow) + 'px)' : '');
        }

        /* --- abrir / fechar --- */
        function closeExpanded() {
            if (currentExpanded) { currentExpanded.classList.remove('expanded'); currentExpanded = null; }
            setTransform('');
        }

        function openItem(item) {
            clearTimeout(closeTimer);
            if (currentExpanded && currentExpanded !== item) {
                currentExpanded.classList.remove('expanded');
            }
            item.classList.add('expanded');
            currentExpanded = item;

            var link = item.closest('.share-link') || item.parentElement;
            var idx  = links.indexOf(link);
            applyShift(idx);
        }

        items.forEach(function (item) {
            item.addEventListener('mouseenter', function () {
                if (window.innerWidth < 769) return;
                openItem(item);
            });
            item.addEventListener('mouseleave', function () {
                if (window.innerWidth < 769) return;
                closeTimer = setTimeout(closeExpanded, STICKY_DELAY);
            });
        });

        initWrapper();
        window.addEventListener('load', initWrapper);
        window.addEventListener('resize', initWrapper);
    });

    /* --- dropdown --- */
    document.querySelectorAll('.dropdown').forEach(function (item) {
        item.addEventListener('click', function (e) { e.stopPropagation(); this.classList.toggle('open'); });
    });
    document.addEventListener('click', function () {
        document.querySelectorAll('.dropdown').forEach(function (item) { item.classList.remove('open'); });
    });

    /* --- GA --- */
    document.querySelectorAll('.top-share .share-link').forEach(function (link) {
        link.addEventListener('click', function () {
            var dataEvent = this.getAttribute('data-event');
            if (typeof gaSendEvent === 'function') {
                gaSendEvent({ category: 'Botão Seguir Rede Sociais', action: 'Follow Social Medias', label: dataEvent, noninteraction: false });
            }
        });
    });
}());
