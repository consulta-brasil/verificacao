/**
 * Segundo passe dos embeds no single.
 *
 * O script async de cada rede as vezes roda antes do HTML ou perde o no.
 * Este arquivo chama a API publica de novo e, se o cartao seguir sem iframe,
 * reinsere o script da rede uma unica vez.
 *
 * @package Abril
 */
(function () {
	'use strict';

	var PASSES = [800, 2500, 6000, 12000];
	var reinjected = {};

	function pending(selector) {
		var nodes = document.querySelectorAll(selector);
		var i;
		for (i = 0; i < nodes.length; i++) {
			if (!nodes[i].querySelector('iframe')) {
				return true;
			}
		}
		return false;
	}

	function callApi(name, fn) {
		try {
			fn();
		} catch (e) {
			/* a rede ainda nao expoe a API; o proximo passe tenta de novo */
		}
	}

	function reinject(key, src, selector, allow) {
		if (!allow || reinjected[key] || !pending(selector)) {
			return;
		}
		reinjected[key] = true;
		var script = document.createElement('script');
		script.async = true;
		script.src = src;
		(document.body || document.documentElement).appendChild(script);
	}

	function pass(late) {
		if (pending('.abril-social-embed--x, blockquote.twitter-tweet') && window.twttr && window.twttr.widgets && typeof window.twttr.widgets.load === 'function') {
			callApi('x', function () { window.twttr.widgets.load(); });
		}
		if (pending('blockquote.instagram-media') && window.instgrm && window.instgrm.Embeds && typeof window.instgrm.Embeds.process === 'function') {
			callApi('instagram', function () { window.instgrm.Embeds.process(); });
		}
		if (pending('.abril-social-embed--pinterest') && window.PinUtils && typeof window.PinUtils.build === 'function') {
			callApi('pinterest', function () { window.PinUtils.build(); });
		}
		if (pending('.abril-facebook-embed--post .fb-post, .fb-post') && window.FB && window.FB.XFBML && typeof window.FB.XFBML.parse === 'function') {
			callApi('facebook', function () { window.FB.XFBML.parse(); });
		}
		reinject('tiktok', 'https://www.tiktok.com/embed.js', 'blockquote.tiktok-embed', late);
		reinject('bluesky', 'https://embed.bsky.app/static/embed.js', '.abril-social-embed--bluesky .bluesky-embed', late);
		reinject('threads', 'https://www.threads.com/embed.js', '.abril-social-embed--threads blockquote', late);
		reinject('snapchat', 'https://www.snapchat.com/embed.js', '.abril-social-embed--snapchat .snapchat-embed', late);
		reinject('pinterest', 'https://assets.pinterest.com/js/pinit.js', '.abril-social-embed--pinterest a[data-pin-do]', late);
		reinject('x', 'https://platform.twitter.com/widgets.js', 'blockquote.twitter-tweet', late);
	}

	function start() {
		PASSES.forEach(function (ms) {
			window.setTimeout(function () { pass(ms >= 6000); }, ms);
		});
		window.addEventListener('load', function () { pass(false); });
		document.addEventListener('visibilitychange', function () {
			if (document.visibilityState === 'visible') {
				pass(true);
			}
		});
	}

	if (document.readyState === 'loading') {
		document.addEventListener('DOMContentLoaded', start);
	} else {
		start();
	}
})();
