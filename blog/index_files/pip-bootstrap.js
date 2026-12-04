/**
 * Bootstrap unificado dos players Dailymotion.
 *
 * Prioridade de PIP:
 * 1) thumbnail
 * 2) primeiro vídeo do conteúdo
 * 3) fallback (bloco final)
 */
/* phpcs:ignoreFile WordPress.Security.NonceVerification.Recommended -- Script de frontend sem processamento de dados de formulário. */
(function() {
    'use strict';

    if (window.__abrilDmBootstrapInitialized) {
        return;
    }
    window.__abrilDmBootstrapInitialized = true;

    var CONTEXT_THUMBNAIL = 'thumbnail';
    var CONTEXT_CONTENT = 'content';
    var CONTEXT_FALLBACK = 'fallback';
    var DOC_POSITION_FOLLOWING = (typeof Node !== 'undefined' && Node.DOCUMENT_POSITION_FOLLOWING) ? Node.DOCUMENT_POSITION_FOLLOWING : 4;
    var DOC_POSITION_PRECEDING = (typeof Node !== 'undefined' && Node.DOCUMENT_POSITION_PRECEDING) ? Node.DOCUMENT_POSITION_PRECEDING : 2;
    var promotedCounter = 0;

    function onReady(callback) {
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', callback);
            return;
        }
        callback();
    }

    function toArray(list) {
        return Array.prototype.slice.call(list || []);
    }

    function hasClass(el, className) {
        return !!(el && el.classList && el.classList.contains(className));
    }

    function closestByClass(el, className) {
        var node = el;
        while (node) {
            if (hasClass(node, className)) {
                return node;
            }
            node = node.parentElement;
        }
        return null;
    }

    function closestWithContext(el) {
        var node = el;
        while (node) {
            if (node.getAttribute) {
                var ctx = node.getAttribute('data-dailymotion-context');
                if (ctx) {
                    return ctx;
                }
            }
            node = node.parentElement;
        }
        return '';
    }

    function normalizeContext(ctx) {
        if (ctx === CONTEXT_THUMBNAIL || ctx === CONTEXT_CONTENT || ctx === CONTEXT_FALLBACK) {
            return ctx;
        }
        return CONTEXT_CONTENT;
    }

    function inferContextFromElement(el) {
        var explicitContext = closestWithContext(el);
        if (explicitContext) {
            return normalizeContext(explicitContext);
        }

        if (closestByClass(el, 'custom-featured-media') || closestByClass(el, 'embed-dailymotion')) {
            return CONTEXT_THUMBNAIL;
        }

        if (closestByClass(el, 'abril-dailymotion-container')) {
            return CONTEXT_FALLBACK;
        }

        if (closestByClass(el, 'content') || closestByClass(el, 'article-content')) {
            return CONTEXT_CONTENT;
        }

        return CONTEXT_CONTENT;
    }

    function compareDomOrder(a, b) {
        if (!a || !b || !a.element || !b.element || a.element === b.element) {
            return 0;
        }

        var relation = a.element.compareDocumentPosition(b.element);
        if (relation & DOC_POSITION_FOLLOWING) {
            return -1;
        }
        if (relation & DOC_POSITION_PRECEDING) {
            return 1;
        }
        return 0;
    }

    function parseVideoIdFromUrl(rawUrl) {
        if (!rawUrl || typeof rawUrl !== 'string') {
            return '';
        }

        var normalizedUrl = rawUrl.trim();
        if (!normalizedUrl) {
            return '';
        }

        if (normalizedUrl.indexOf('//') === 0) {
            normalizedUrl = window.location.protocol + normalizedUrl;
        }

        var matches = normalizedUrl.match(/(?:dailymotion\.com\/(?:embed\/video|video)\/|dai\.ly\/)([a-zA-Z0-9]+)/i);
        if (matches && matches[1]) {
            return matches[1];
        }

        if (normalizedUrl.indexOf('geo.dailymotion.com/player/') !== -1) {
            var query = normalizedUrl.split('?')[1] || '';
            if (query) {
                var params = query.split('&');
                for (var i = 0; i < params.length; i++) {
                    var parts = params[i].split('=');
                    if (parts.length === 2 && parts[0] === 'video' && parts[1]) {
                        return parts[1];
                    }
                }
            }
        }

        return '';
    }

    function readCandidateMetadataFromElement(el) {
        var wrapper = closestByClass(el, 'abril-video-wrapper--dailymotion');
        if (!wrapper || !wrapper.getAttribute) {
            return {
                title: '',
                thumbnail_url: ''
            };
        }

        return {
            title: wrapper.getAttribute('data-video-title') || wrapper.getAttribute('data-dailymotion-title') || '',
            thumbnail_url: wrapper.getAttribute('data-video-thumbnail') || wrapper.getAttribute('data-dailymotion-thumbnail') || ''
        };
    }

    function replaceIframeWithContainer(iframe, context, videoId) {
        promotedCounter += 1;

        var container = document.createElement('div');
        container.id = 'dailymotion-promoted-player-' + promotedCounter;
        container.className = 'abril-dailymotion-video-embed abril-dailymotion-promoted-embed';
        container.setAttribute('data-dailymotion-promoted', '1');
        container.setAttribute('data-video-provider', 'dailymotion');
        container.setAttribute('data-video-id', videoId);
        container.setAttribute('data-dailymotion-context', context);

        if (closestByClass(iframe, 'fit-video')) {
            container.style.position = 'absolute';
            container.style.top = '0';
            container.style.left = '0';
            container.style.width = '100%';
            container.style.height = '100%';
        } else {
            container.style.width = iframe.style.width || '100%';
            container.style.height = iframe.style.height || '100%';
        }

        iframe.parentNode.replaceChild(container, iframe);
        return container;
    }

    function collectPromotedIframeCandidates() {
        var selector = [
            'iframe[src*="dailymotion.com/embed/video"]',
            'iframe[src*="dailymotion.com/video/"]',
            'iframe[src*="dai.ly/"]',
            'iframe[src*="geo.dailymotion.com/player/"]'
        ].join(',');

        var iframeNodes = toArray(document.querySelectorAll(selector));
        var candidates = [];

        iframeNodes.forEach(function(iframe) {
            if (iframe.getAttribute('data-abril-dm-promoted') === '1') {
                return;
            }

            if (closestByClass(iframe, 'dailymotion-player-wrapper')) {
                return;
            }

            var isThumbnailEmbed = !!closestByClass(iframe, 'custom-featured-media');
            var isArticleEmbed = !!closestByClass(iframe, 'article') || !!closestByClass(iframe, 'article-content') || !!closestByClass(iframe, 'content');
            if (!isThumbnailEmbed && !isArticleEmbed) {
                return;
            }

            var src = iframe.getAttribute('src') || '';
            var videoId = parseVideoIdFromUrl(src);
            if (!videoId) {
                return;
            }

            var context = inferContextFromElement(iframe);
            var metadata = readCandidateMetadataFromElement(iframe);
            var container = replaceIframeWithContainer(iframe, context, videoId);

            candidates.push({
                key: container.id,
                container_id: container.id,
                type: 'video',
                id: videoId,
                title: metadata.title,
                thumbnail_url: metadata.thumbnail_url,
                player_id: null,
                context: context,
                source: 'promoted-iframe',
                element: container
            });
        });

        return candidates;
    }

    function collectQueuedCandidates() {
        var queue = window.__abrilDmQueuedPlayers || [];
        var candidates = [];

        queue.forEach(function(payload) {
            var players = (payload && payload.playersData) ? payload.playersData : [];
            players.forEach(function(playerData) {
                if (!playerData || !playerData.container_id || !playerData.id) {
                    return;
                }

                var container = document.getElementById(playerData.container_id);
                if (!container) {
                    return;
                }

                var context = normalizeContext(playerData.context || inferContextFromElement(container));
                candidates.push({
                    key: playerData.container_id,
                    container_id: playerData.container_id,
                    type: playerData.type || 'video',
                    id: playerData.id,
                    player_id: playerData.player_id || null,
                    context: context,
                    source: 'queued',
                    element: container
                });
            });
        });

        return candidates;
    }

    function uniqueCandidates(candidates) {
        var seen = {};
        return candidates.filter(function(candidate) {
            if (!candidate || !candidate.key || seen[candidate.key]) {
                return false;
            }
            seen[candidate.key] = true;
            return true;
        });
    }

    function pickOwner(candidates) {
        var thumbnails = [];
        var contents = [];
        var fallbacks = [];

        candidates.forEach(function(candidate) {
            var context = normalizeContext(candidate.context);
            if (context === CONTEXT_THUMBNAIL) {
                thumbnails.push(candidate);
            } else if (context === CONTEXT_FALLBACK) {
                fallbacks.push(candidate);
            } else {
                contents.push(candidate);
            }
        });

        thumbnails.sort(compareDomOrder);
        contents.sort(compareDomOrder);
        fallbacks.sort(compareDomOrder);

        if (thumbnails.length) {
            return thumbnails[0];
        }
        if (contents.length) {
            return contents[0];
        }
        if (fallbacks.length) {
            return fallbacks[0];
        }
        return null;
    }

    function getLibraryPlayerId(owner) {
        if (owner && owner.player_id && owner.player_id !== 'default') {
            return owner.player_id;
        }

        var queue = window.__abrilDmQueuedPlayers || [];
        for (var i = 0; i < queue.length; i++) {
            if (queue[i] && queue[i].libraryPlayerId && queue[i].libraryPlayerId !== 'default') {
                return queue[i].libraryPlayerId;
            }
        }

        if (window.abrilDailymotionPipConfig && window.abrilDailymotionPipConfig.defaultPlayerId) {
            return window.abrilDailymotionPipConfig.defaultPlayerId;
        }

        return 'default';
    }

    function sanitizeText(text) {
        if (!text || typeof text !== 'string') {
            return '';
        }

        var str = text.toLowerCase();
        if (str.normalize) {
            str = str.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
        }
        str = str.replace(/&amp/g, 'e').replace(/&/g, 'e');
        str = str.replace(/[$%@#\(\)+*!><"'}{|^~;]/g, '');
        str = str.replace(/\s+/g, ' ').trim();
        return str;
    }

    function isValidPpid(value) {
        if (!value || typeof value !== 'string') {
            return false;
        }

        return /^[0-9a-zA-Z]{32,150}$/.test(value.trim());
    }

    function getLocalStorageItem(key) {
        try {
            return window.localStorage ? window.localStorage.getItem(key) : '';
        } catch (e) {
            return '';
        }
    }

    function setLocalStorageItem(key, value) {
        try {
            if (window.localStorage) {
                window.localStorage.setItem(key, value);
            }
        } catch (e) {
            return;
        }
    }

    function getFallbackPpidSource() {
        var logUser = '';

        try {
            var rawAssetsUser = getLocalStorageItem('abrilAssetsUser');
            var assetsUser = rawAssetsUser ? JSON.parse(rawAssetsUser) : null;
            if (assetsUser && assetsUser.crm) {
                logUser = String(assetsUser.crm);
            }
        } catch (e) {
            logUser = '';
        }

        if (logUser) {
            return logUser;
        }

        return getLocalStorageItem('abrilUserId') || '';
    }

    function hashPpidSource(value) {
        if (typeof window.md5 !== 'function') {
            return '';
        }

        try {
            return window.md5(String(value));
        } catch (e) {
            return '';
        }
    }

    function getPpid() {
        var storedPpid = getLocalStorageItem('abrAdPPID');
        if (isValidPpid(storedPpid)) {
            return storedPpid.trim();
        }

        var fallbackSource = getFallbackPpidSource();
        if (!fallbackSource) {
            return '';
        }

        var fallbackPpid = hashPpidSource(fallbackSource);
        if (!isValidPpid(fallbackPpid)) {
            return '';
        }

        setLocalStorageItem('abrAdPPID', fallbackPpid);
        return fallbackPpid;
    }

    function getConfiguredCustomConfig() {
        var config = window.abrilDailymotionPipConfig;
        if (!config || !config.customConfig || typeof config.customConfig !== 'object') {
            return {};
        }

        return config.customConfig;
    }

    function appendKeyvalue(keyvalues, key, value) {
        if (value === null || typeof value === 'undefined' || value === '') {
            return keyvalues;
        }

        var separator = keyvalues ? '&' : '';
        return keyvalues + separator + encodeURIComponent(key) + '=' + encodeURIComponent(String(value));
    }

    function mergeConfiguredCustomConfig(customConfig) {
        var configuredCustomConfig = getConfiguredCustomConfig();
        var allowedKeys = ['pmnd', 'pmxd', 'pmad', 'vpos'];

        allowedKeys.forEach(function(key) {
            var value = configuredCustomConfig[key];
            if (value === null || typeof value === 'undefined' || value === '') {
                return;
            }
            customConfig[key] = value;
        });

        customConfig.keyvalues = appendKeyvalue(
            customConfig.keyvalues || '',
            'pod',
            configuredCustomConfig.pod
        );

        if (!customConfig.keyvalues) {
            delete customConfig.keyvalues;
        }
    }

    function buildCustomConfig() {
        var cd = window.customData;
        var customConfig = {};

        if (cd && typeof cd === 'object') {
            var marca = sanitizeText(cd.marca || '').replace(/\s/g, '');
            if (marca) {
                if (marca === 'vejasaopaulo') {
                    marca = 'vejasp';
                }
                if (marca === 'casacombr') {
                    marca = 'casa';
                }

                var editoria = '';
                if (cd.editoria && typeof cd.editoria === 'object' && cd.editoria.length > 0) {
                    editoria = sanitizeText(cd.editoria[0]).replace(/\s/g, '-');
                } else if (cd.editoria && typeof cd.editoria === 'string') {
                    editoria = sanitizeText(cd.editoria).replace(/\s/g, '-');
                }

                var tags = '';
                if (cd.keywords && typeof cd.keywords === 'string') {
                    var rawKeywords = cd.keywords.replace(/[\r\n]+/g, ',');
                    var keywordsArray = rawKeywords.split(',');
                    var sanitizedTags = [];
                    for (var i = 0; i < keywordsArray.length; i++) {
                        var tag = sanitizeText(keywordsArray[i]).replace(/\s/g, '-');
                        if (tag) {
                            sanitizedTags.push(tag);
                        }
                    }
                    tags = sanitizedTags.join(',');
                }

                var tipoPagina = sanitizeText(cd['tipo-pagina'] || '').replace(/\s/g, '-');
                var marcaCanal = editoria ? marca + '/' + editoria : marca;

                var keyvalues = '';
                if (marcaCanal) {
                    keyvalues += 'marca_canal=' + marcaCanal;
                }
                if (tags) {
                    keyvalues += '&tags=' + tags;
                }
                if (tipoPagina) {
                    keyvalues += '&tipo_pagina=' + tipoPagina;
                }

                if (keyvalues) {
                    customConfig.dynamiciu = '/9287/' + marca + '/instream_broadcast';
                    customConfig.keyvalues = keyvalues;
                }
            }
        }

        var ppid = getPpid();
        if (ppid) {
            customConfig.ppid = ppid;
        }

        mergeConfiguredCustomConfig(customConfig);

        if (Object.keys(customConfig).length === 0) {
            return null;
        }

        return customConfig;
    }

    function loadDailymotionLibrary(libraryPlayerId, callback) {
        if (typeof window.dailymotion !== 'undefined' && window.dailymotion && window.dailymotion.createPlayer) {
            callback();
            return;
        }

        var scriptId = 'abril-dailymotion-sdk-script';
        var existingScript = document.getElementById(scriptId);
        if (existingScript) {
            if (existingScript.getAttribute('data-loaded') === '1') {
                callback();
                return;
            }
            existingScript.addEventListener('load', callback);
            return;
        }

        var script = document.createElement('script');
        script.id = scriptId;
        if (libraryPlayerId && libraryPlayerId !== 'default') {
            script.src = 'https://geo.dailymotion.com/libs/player/' + encodeURIComponent(libraryPlayerId) + '.js';
        } else {
            script.src = 'https://geo.dailymotion.com/libs/player.js';
        }
        script.async = true;
        script.addEventListener('load', function() {
            script.setAttribute('data-loaded', '1');
            callback();
        });
        document.head.appendChild(script);
    }

    function getSecondaryPlayerId() {
        if (window.abrilDailymotionPipConfig && window.abrilDailymotionPipConfig.secondaryPlayerId) {
            return window.abrilDailymotionPipConfig.secondaryPlayerId;
        }

        return '';
    }

    function buildStandardEmbedUrl(candidate, libraryPlayerId) {
        if (!candidate || !candidate.id) {
            return '';
        }

        var itemId = encodeURIComponent(candidate.id);
        var iframePlayerId = '';
        if (candidate.player_id && candidate.player_id !== 'default') {
            iframePlayerId = candidate.player_id;
        } else if (libraryPlayerId && libraryPlayerId !== 'default') {
            iframePlayerId = libraryPlayerId;
        }

        if (iframePlayerId) {
            var query = [];
            if (candidate.type === 'playlist') {
                query.push('playlist=' + itemId);
            } else {
                query.push('video=' + itemId);
            }
            query.push('autostart=off');

            return 'https://geo.dailymotion.com/player/' + encodeURIComponent(iframePlayerId) + '.html?' + query.join('&');
        }

        if (candidate.type === 'playlist') {
            return 'https://www.dailymotion.com/embed/playlist/' + itemId + '?autoplay=0';
        }

        return 'https://www.dailymotion.com/embed/video/' + itemId + '?autoplay=0';
    }

    function renderSecondaryIframe(candidate, libraryPlayerId) {
        if (!candidate || !candidate.container_id) {
            return;
        }

        var container = document.getElementById(candidate.container_id);
        if (!container || container.getAttribute('data-dm-secondary-ready') === '1') {
            return;
        }

        var embedUrl = buildStandardEmbedUrl(candidate, libraryPlayerId);
        if (!embedUrl) {
            return;
        }

        container.setAttribute('data-dm-secondary-ready', '1');
        container.setAttribute('data-dailymotion-context', normalizeContext(candidate.context));
        container.innerHTML = '';

        var iframe = document.createElement('iframe');
        iframe.src = embedUrl;
        iframe.setAttribute('frameborder', '0');
        iframe.setAttribute('allowfullscreen', '');
        iframe.setAttribute('allow', 'fullscreen; picture-in-picture; web-share');
        iframe.setAttribute('loading', 'lazy');
        iframe.setAttribute('title', candidate && candidate.title ? candidate.title : 'Dailymotion video player');

        container.appendChild(iframe);
    }

    function createPlayer(candidate, libraryPlayerId, customConfig, allowAutoplay, overridePlayerId) {
        if (!window.dailymotion || !window.dailymotion.createPlayer) {
            return Promise.resolve();
        }

        var config = {
            params: {
                mute: true
            }
        };

        if (!allowAutoplay) {
            config.params.autostart = 'off';
        }

        if (customConfig) {
            config.params.customConfig = customConfig;
        }

        if (candidate.type === 'playlist') {
            config.playlist = candidate.id;
        } else {
            config.video = candidate.id;
        }

        if (overridePlayerId && overridePlayerId !== libraryPlayerId && overridePlayerId !== 'default') {
            config.player = overridePlayerId;
        } else if (candidate.player_id && candidate.player_id !== libraryPlayerId && candidate.player_id !== 'default') {
            config.player = candidate.player_id;
        }

        return window.dailymotion.createPlayer(candidate.container_id, config)
            .then(function(player) {
                var container = document.getElementById(candidate.container_id);
                if (container) {
                    container.setAttribute('data-dailymotion-context', normalizeContext(candidate.context));
                    var iframe = container.querySelector('iframe');
                    if (iframe) {
                        iframe.setAttribute('loading', 'lazy');
                    }
                }

                return player;
            })
            .catch(function() {
                return null;
            });
    }

    function bootstrap() {
        var queuedCandidates = collectQueuedCandidates();
        var iframeCandidates = collectPromotedIframeCandidates();
        var candidates = uniqueCandidates(queuedCandidates.concat(iframeCandidates));

        if (!candidates.length) {
            return;
        }

        var owner = pickOwner(candidates);
        if (!owner) {
            return;
        }

        var orderedCandidates = candidates.slice().sort(compareDomOrder);
        var autoplayCandidate = orderedCandidates[0] || owner;
        var libraryPlayerId = getLibraryPlayerId(owner);
        var secondaryPlayerId = getSecondaryPlayerId();
        var customConfig = buildCustomConfig();

        loadDailymotionLibrary(libraryPlayerId, function() {
            var prepareRemaining = function() {
                candidates.forEach(function(candidate) {
                    if (candidate.key === autoplayCandidate.key) {
                        return;
                    }

                    if (secondaryPlayerId) {
                        createPlayer(candidate, libraryPlayerId, customConfig, false, secondaryPlayerId);
                    } else {
                        renderSecondaryIframe(candidate, libraryPlayerId);
                    }
                });
            };

            createPlayer(autoplayCandidate, libraryPlayerId, customConfig, true, '')
                .then(prepareRemaining)
                .catch(prepareRemaining);
        });
    }

    onReady(bootstrap);
})();
