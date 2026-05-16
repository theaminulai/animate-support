/**
 * Initialize front-end animation triggers for elements that declare
 * `data-animate-name`, while respecting the user's reduced-motion preference.
 */
(function () {
	if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
		return;
	}

	const targets = document.querySelectorAll('[data-animate-name]');

	if (!targets.length) {
		return;
	}

	// Initial hidden state
	targets.forEach((el) => {
		el.style.opacity = '0';
		el.style.visibility = 'hidden';
	});

	const observer = new IntersectionObserver(
		(entries, obs) => {
			entries.forEach((entry) => {
				if (!entry.isIntersecting) {
					return;
				}

				const el = entry.target;
				const animationClass =
					el.getAttribute('data-animate-name');

				if (!animationClass) {
					obs.unobserve(el);
					return;
				}

				// Make visible before animation
				el.style.visibility = 'visible';

				// Force reflow
				void el.offsetHeight;

				// Add animation classes
				el.classList.add(
					'animate__animated',
					animationClass
				);

				// Fade in
				el.style.opacity = '1';

				obs.unobserve(el);
			});
		},
		{
			threshold: 0.15,
			rootMargin: '0px 0px -10% 0px',
		}
	);

	targets.forEach((el) => {
		observer.observe(el);

		// Handle already visible elements
		const rect = el.getBoundingClientRect();

		if (
			rect.top < window.innerHeight &&
			rect.bottom > 0
		) {
			const animationClass = el.getAttribute('data-animate-name');

			el.style.visibility = 'visible';
			el.style.opacity = '1';

			el.classList.add(
				'animate__animated',
				animationClass
			);

			observer.unobserve(el);
		}
	});
})();