;(function () {
	'use strict'

	const videoSelector = '.wp-video video'
	const configuredAttribute = 'data-abril-video-orientation-configured'

	/**
	 * Updates the wrapper class from the video's intrinsic dimensions.
	 *
	 * @param {HTMLVideoElement} video Native video element.
	 */
	function updateOrientation(video) {
		const wrapper = video.closest('.wp-video')

		if (!wrapper) {
			return
		}

		const hasMetadata = video.videoWidth > 0 && video.videoHeight > 0
		const isVertical = hasMetadata && video.videoHeight > video.videoWidth

		wrapper.classList.toggle('is-vertical', isVertical)
	}

	/**
	 * Adds the metadata listener once for a native WordPress video.
	 *
	 * @param {HTMLVideoElement} video Native video element.
	 */
	function configureVideo(video) {
		if (video.hasAttribute(configuredAttribute)) {
			return
		}

		video.setAttribute(configuredAttribute, 'true')
		video.addEventListener('loadedmetadata', function () {
			updateOrientation(video)
		})

		if (video.readyState >= 1) {
			updateOrientation(video)
		}
	}

	/**
	 * Finds videos in the initial document or in a dynamically inserted node.
	 *
	 * @param {Document|Element} root Root node to inspect.
	 */
	function scanVideos(root) {
		if (root.matches && root.matches(videoSelector)) {
			configureVideo(root)
		}

		if (root.querySelectorAll) {
			root.querySelectorAll(videoSelector).forEach(configureVideo)
		}
	}

	function init() {
		const content = document.querySelector('section.content')

		if (!content) {
			return
		}

		scanVideos(content)

		const observer = new MutationObserver(function (mutations) {
			mutations.forEach(function (mutation) {
				mutation.addedNodes.forEach(function (node) {
					scanVideos(node)
				})
			})
		})

		observer.observe(content, {
			childList: true,
			subtree: true,
		})
	}

	if ('loading' === document.readyState) {
		document.addEventListener('DOMContentLoaded', init, { once: true })
	} else {
		init()
	}
})()
