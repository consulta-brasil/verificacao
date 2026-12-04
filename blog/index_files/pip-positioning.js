/**
 * Ajusta o offset do PIP do Dailymotion conforme a altura do anchor ads.
 */
(function() {
    'use strict';

    var anchorId = 'abrAdAnchor';
    var wrapperSelector = '.dailymotion-player-wrapper';
    var contentWrapperSelector = '.abril-video-wrapper--dailymotion';
    var anchorGapClosed = 10;
    var anchorGapOpen = 28;
    var lastOffset = null;
    var anchorObserver = null;
    var sizeObserver = null;
    var pipJumpGap = 32;
    var afterTextSelectors = [
        '.ads.after-text',
        '.ads.post-ads',
        '.ads.video-ads',
        '.abrAD.aftertext',
        '.abrAD[data-format="aftertext"]',
    ];

    function getAnchor() {
        return document.getElementById(anchorId);
    }

    function closest(el, selector) {
        if (!el || !selector) {
            return null;
        }

        if (typeof el.closest === 'function') {
            return el.closest(selector);
        }

        var node = el;
        while (node) {
            if (node.matches && node.matches(selector)) {
                return node;
            }
            node = node.parentElement;
        }

        return null;
    }

    function isAnchorOpen(anchor) {
        return anchor && anchor.classList.contains('open');
    }

    function getAnchorHeight(anchor) {
        if (!anchor) {
            return 0;
        }
        var rect = anchor.getBoundingClientRect();
        return Math.round(rect.height || 0);
    }

    function setWrapperOffset(px) {
        var wrappers = document.querySelectorAll(wrapperSelector);
        if (!wrappers.length) {
            return;
        }
        wrappers.forEach(function(wrapper) {
            if (px === null) {
                wrapper.style.removeProperty('--position-bottom');
                return;
            }
            wrapper.style.setProperty('--position-bottom', px + 'px');
        });
    }

    function isPipActive(wrappers) {
        for (var i = 0; i < wrappers.length; i++) {
            var style = window.getComputedStyle(wrappers[i]);
            if (style && style.position === 'fixed') {
                return true;
            }
        }
        return false;
    }

    function setPipStateClass(active) {
        document.body.classList.toggle('dm-pip-active', active);
    }

    function syncPipWrapperClasses(wrappers) {
        var contentWrappers = document.querySelectorAll(contentWrapperSelector);
        var activeContentWrapper = null;

        for (var i = 0; i < wrappers.length; i++) {
            var style = window.getComputedStyle(wrappers[i]);
            if (!style || style.position !== 'fixed') {
                continue;
            }

            activeContentWrapper = closest(wrappers[i], contentWrapperSelector);
            if (activeContentWrapper) {
                break;
            }
        }

        for (var j = 0; j < contentWrappers.length; j++) {
            contentWrappers[j].classList.toggle('abril-video-wrapper--pip', contentWrappers[j] === activeContentWrapper);
        }
    }

    function isVisibleElement(el) {
        if (!el) {
            return false;
        }

        var rect = el.getBoundingClientRect();
        if (!rect || rect.width <= 0 || rect.height <= 0) {
            return false;
        }

        var style = window.getComputedStyle(el);
        if (!style) {
            return false;
        }

        return style.display !== 'none' && style.visibility !== 'hidden';
    }

    function overlapsHorizontally(leftA, rightA, leftB, rightB) {
        return !(rightA <= leftB || leftA >= rightB);
    }

    function overlapsVertically(topA, bottomA, topB, bottomB) {
        return !(bottomA <= topB || topA >= bottomB);
    }

    function getExpandedObstacleRect(obstacle) {
        if (!obstacle) {
            return null;
        }

        var baseRect = obstacle.getBoundingClientRect();
        if (!baseRect) {
            return null;
        }

        var top = baseRect.top;
        var right = baseRect.right;
        var bottom = baseRect.bottom;
        var left = baseRect.left;

        var adsContainer = obstacle.closest('.ads');
        if (adsContainer) {
            var adsRect = adsContainer.getBoundingClientRect();
            if (adsRect && adsRect.width > 0 && adsRect.height > 0) {
                top = Math.min(top, adsRect.top);
                right = Math.max(right, adsRect.right);
                bottom = Math.max(bottom, adsRect.bottom);
                left = Math.min(left, adsRect.left);
            }
        }

        var innerSelectors = [
            '.abrAD',
            '.widget-box',
            '.position',
            '.adContainer',
            'iframe',
            '[id^="google_ads_iframe"]'
        ];
        var innerNodes = obstacle.querySelectorAll(innerSelectors.join(','));

        for (var i = 0; i < innerNodes.length; i++) {
            var inner = innerNodes[i];
            if (!isVisibleElement(inner)) {
                continue;
            }
            var rect = inner.getBoundingClientRect();
            if (!rect) {
                continue;
            }
            top = Math.min(top, rect.top);
            right = Math.max(right, rect.right);
            bottom = Math.max(bottom, rect.bottom);
            left = Math.min(left, rect.left);
        }

        return { top: top, right: right, bottom: bottom, left: left };
    }

    function adjustOffsetToJumpAfterText(baseOffset, viewHeight, playerHeight, wrapperRect) {
        if (!wrapperRect) {
            return baseOffset;
        }

        var offset = baseOffset;
        var pipLeft = wrapperRect.left;
        var pipRight = wrapperRect.right;
        var obstacles = document.querySelectorAll(afterTextSelectors.join(','));

        for (var attempt = 0; attempt < 4; attempt++) {
            var changed = false;
            var pipTop = viewHeight - offset - playerHeight;
            var pipBottom = viewHeight - offset;

            for (var i = 0; i < obstacles.length; i++) {
                var obstacle = obstacles[i];
                if (!isVisibleElement(obstacle)) {
                    continue;
                }

                var obstacleRect = getExpandedObstacleRect(obstacle);
                if (!obstacleRect) {
                    continue;
                }

                if (!overlapsHorizontally(pipLeft, pipRight, obstacleRect.left, obstacleRect.right)) {
                    continue;
                }

                if (!overlapsVertically(pipTop, pipBottom, obstacleRect.top, obstacleRect.bottom)) {
                    continue;
                }

                // Garante que o fundo do PIP fique acima do topo do ad (+ folga).
                var neededOffset = Math.ceil(viewHeight - obstacleRect.top + pipJumpGap);
                if (neededOffset > offset) {
                    offset = neededOffset;
                    changed = true;
                }
            }

            if (!changed) {
                break;
            }
        }

        return offset;
    }

    function needsWrapperUpdate(px) {
        var wrappers = document.querySelectorAll(wrapperSelector);
        if (!wrappers.length) {
            return false;
        }
        var expected = px + 'px';
        for (var i = 0; i < wrappers.length; i++) {
            if (wrappers[i].style.getPropertyValue('--position-bottom') !== expected) {
                return true;
            }
        }
        return false;
    }

    function nudgeScroll() {
        var scrollTop = window.pageYOffset || document.documentElement.scrollTop || 0;
        window.scrollTo(0, scrollTop + 1);
        window.requestAnimationFrame(function() {
            window.scrollTo(0, scrollTop);
        });
    }

    function updatePipPosition() {
        var viewHeight = window.innerHeight;
        var wrappers = document.querySelectorAll(wrapperSelector);
        syncPipWrapperClasses(wrappers);
        if (!wrappers.length) return;

        var active = isPipActive(wrappers);
        setPipStateClass(active);

        var activeWrapper = wrappers[0];
        for (var w = 0; w < wrappers.length; w++) {
            var computed = window.getComputedStyle(wrappers[w]);
            if (computed && computed.position === 'fixed') {
                activeWrapper = wrappers[w];
                break;
            }
        }

        // Mede a altura do player. Se não conseguir, usa 200 como valor seguro para prever colisão.
        var playerRect = activeWrapper ? activeWrapper.getBoundingClientRect() : null;
        var playerHeight = playerRect ? playerRect.height : 0;
        if (!playerHeight || playerHeight < 50) playerHeight = 200;
        
        // 1. PUSH (Vem de baixo): base quando fechado e offset maior quando anchor está open.
        //    O +28 considera também a alça/toggle do anchor para evitar sobreposição visual.
        var targetPush = anchorGapClosed;

        var anchor = getAnchor();
        if (isAnchorOpen(anchor)) {
            targetPush = Math.max(targetPush, getAnchorHeight(anchor) + anchorGapOpen);
        }

        // 2. CEILING (Vem de cima): limite de viewport para manter o topo do PIP visível.
        var maxAllowedBottomOffset = viewHeight - playerHeight;

        // O offset final é o desejo (push) respeitando o limite (ceiling)
        var finalOffset = Math.round(Math.min(targetPush, maxAllowedBottomOffset));

        var jumpedAfterText = false;

        // Quando houver colisão com o bloco after-text, sobe o PIP para "pular" o ad.
        if (active && playerRect) {
            var adjustedOffset = adjustOffsetToJumpAfterText(finalOffset, viewHeight, playerHeight, playerRect);
            if (adjustedOffset > finalOffset) {
                jumpedAfterText = true;
                finalOffset = adjustedOffset;
            }
        }

        // Sem colisão: mantém limite padrão de viewport.
        // Com colisão after-text: permite subir mais para garantir salto total do banner.
        if (jumpedAfterText) {
            var absoluteMaxOffset = Math.round(viewHeight);
            if (finalOffset > absoluteMaxOffset) {
                finalOffset = absoluteMaxOffset;
            }
        } else if (finalOffset > maxAllowedBottomOffset) {
            finalOffset = maxAllowedBottomOffset;
        }
        
        // Se o billboard estiver bloqueando muito embaixo (empurrando o PIP pra fora da tela)
        // ainda assim respeitamos o "travar abaixo", mesmo que fique negativo ( some da tela ).
        // Mas vamos evitar valores absurdos negativos se possível.
        if (finalOffset < -playerHeight) finalOffset = -playerHeight;

        if (finalOffset === lastOffset && !needsWrapperUpdate(finalOffset)) {
            return;
        }

        lastOffset = finalOffset;
        setWrapperOffset(finalOffset);
    }

    function observeAnchor(anchor) {
        if (anchorObserver) {
            anchorObserver.disconnect();
        }
        
        anchorObserver = new MutationObserver(function(mutations) {
            for (var i = 0; i < mutations.length; i++) {
                if (mutations[i].type === 'attributes' && mutations[i].attributeName === 'class') {
                    var currentState = isAnchorOpen(anchor);
                    if (currentState !== lastAnchorState) {
                        lastAnchorState = currentState;
                        nudgeScroll();
                    }
                    updatePipPosition();
                }
            }
        });
        anchorObserver.observe(anchor, { attributes: true, attributeFilter: ['class'] });

        if (sizeObserver) {
            sizeObserver.disconnect();
        }
        if ('ResizeObserver' in window) {
            sizeObserver = new ResizeObserver(function() {
                var currentHeight = getAnchorHeight(anchor);
                var heightChanged = currentHeight !== lastAnchorHeight;
                
                if (heightChanged) {
                    lastAnchorHeight = currentHeight;
                }
                
                updatePipPosition();
                
                if (heightChanged) {
                    nudgeScroll();
                }
            });
            sizeObserver.observe(anchor);
        }
    }

    function observeWrappers() {
        var wrapperObserver = new MutationObserver(function() {
            updatePipPosition();
        });
        wrapperObserver.observe(document.body, { childList: true, subtree: true });
    }

    var lastAnchorState = null;
    var lastAnchorHeight = 0;

    function init() {
        observeWrappers();

        // Escutar scroll e resize para billboards no conteúdo
        window.addEventListener('scroll', updatePipPosition, { passive: true });
        window.addEventListener('resize', updatePipPosition);

        // Observar mudanças no body para detectar o anchor ads e billboards dinâmicos
        var bodyObserver = new MutationObserver(function() {
            var anchor = getAnchor();
            
            // Se o anchor sumiu, resetamos o estado
            if (!anchor && anchorObserver) {
                anchorObserver.disconnect();
                anchorObserver = null;
                lastAnchorState = null;
                lastAnchorHeight = 0;
            }
            
            // Se o anchor foi encontrado e ainda não temos um observer nele
            if (anchor && !anchorObserver) {
                observeAnchor(anchor);
                lastAnchorState = isAnchorOpen(anchor);
                lastAnchorHeight = getAnchorHeight(anchor);
            }
            
            updatePipPosition();
            
            // Monitorar especificamente a mudança da classe 'open' para o nudgeScroll
            if (anchor) {
                var currentState = isAnchorOpen(anchor);
                if (currentState !== lastAnchorState) {
                    lastAnchorState = currentState;
                    nudgeScroll();
                }
            }
        });

        bodyObserver.observe(document.body, { 
            childList: true, 
            subtree: true, 
            attributes: true, 
            attributeFilter: ['class'] 
        });

        // Caso o anchor já exista no momento do init
        var existingAnchor = getAnchor();
        if (existingAnchor) {
            lastAnchorState = isAnchorOpen(existingAnchor);
            lastAnchorHeight = getAnchorHeight(existingAnchor);
            observeAnchor(existingAnchor);
        }

        updatePipPosition();
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();
