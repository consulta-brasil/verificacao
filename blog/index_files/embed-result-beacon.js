/**
 * Mede se o embed hidratou. Amostra de 10% (ou ?abr_embed_beacon=1).
 * Empurra um evento social_embed_result no dataLayer. Sem endpoint proprio.
 */
(function () {
	'use strict';

	var DELAY_MS = 12000;

	function forced() {
		try {
			return /(?:\?|&)abr_embed_beacon=1(?:&|$)/.test(window.location.search);
		} catch (e) {
			return false;
		}
	}

	function providerOf(el) {
		var cls = String(el.className || '');
		var match = cls.match(/abril-social-embed--([a-z0-9-]+)/);
		if (match) {
			return match[1].replace(/-grid$/, '');
		}
		if (cls.indexOf('tiktok-embed') !== -1) {
			return 'tiktok';
		}
		if (cls.indexOf('twitter-tweet') !== -1) {
			return 'x';
		}
		if (cls.indexOf('fb-post') !== -1 || cls.indexOf('abril-facebook-embed') !== -1) {
			return 'facebook';
		}
		return 'other';
	}

	function hydrated(el, provider) {
		if (provider === 'instagram' && el.getAttribute('data-abril-ig-state') === 'eligible') {
			return true;
		}
		return !!el.querySelector('iframe');
	}

	function collect() {
		var nodes = [];
		var seen = [];
		function add(list) {
			var i;
			for (i = 0; i < list.length; i++) {
				if (seen.indexOf(list[i]) === -1) {
					seen.push(list[i]);
					nodes.push(list[i]);
				}
			}
		}
		add(document.querySelectorAll('.abril-social-embed, .abril-facebook-embed--post'));
		add(document.querySelectorAll('blockquote.tiktok-embed, blockquote.twitter-tweet, .fb-post'));
		return nodes.filter(function (el) {
			return !el.parentElement || !el.parentElement.closest || !el.parentElement.closest('.abril-social-embed, .abril-facebook-embed--post');
		});
	}

	function report() {
		var rows = collect().map(function (el) {
			var provider = providerOf(el);
			var ok = hydrated(el, provider);
			return {
				provider: provider,
				state: ok ? 'ok' : (el.getAttribute('data-abril-ig-state') || 'missing'),
				error: el.getAttribute('data-abril-ig-error') || '',
				width: Math.round(el.getBoundingClientRect().width)
			};
		});
		var failed = rows.filter(function (row) { return row.state !== 'ok'; });
		var payload = {
			event: 'social_embed_result',
			embed_total: rows.length,
			embed_ok: rows.length - failed.length,
			embed_failed: failed.length,
			embed_errors: failed.map(function (row) {
				return row.provider + ':' + (row.error || row.state);
			}).join('|').slice(0, 500)
		};
		window.AbrilSocialEmbedBeacon = { rows: rows, payload: payload };
		if (!rows.length) {
			return;
		}
		window.dataLayer = window.dataLayer || [];
		window.dataLayer.push(payload);
	}

	function start() {
		if (!forced() && Math.random() >= 0.1) {
			return;
		}
		window.setTimeout(report, DELAY_MS);
	}

	if (document.readyState === 'loading') {
		document.addEventListener('DOMContentLoaded', start);
	} else {
		start();
	}
})();
