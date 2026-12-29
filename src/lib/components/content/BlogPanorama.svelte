<script lang="ts">
	import { layerUrls } from '#lib/alpine.js';

	// CSS paints the nearest ridge first. Omit the meadow and character.
	const background = (theme: 'light' | 'dark') =>
		layerUrls(theme)
			.slice(0, 5)
			.reverse()
			.map((url) => `url("${url}")`)
			.join(', ');
</script>

<div
	class="panorama"
	data-spatial-return-layer
	aria-hidden="true"
	style:--day={background('light')}
	style:--night={background('dark')}
></div>

<style>
	.panorama {
		position: absolute;
		inset: 0 0 auto;
		height: clamp(24rem, 27vw, 33rem);
		pointer-events: none;
		background-image: var(--day);
		/* Keep the sun clear of the header. Crop the ridges individually so
		   the nearer slopes flank the title even on a very wide display. */
		--sky: max(86rem, 100vw);
		--forest: max(108rem, 150vw);
		background-size:
			var(--forest) auto,
			var(--sky) auto,
			var(--sky) auto,
			var(--sky) auto,
			var(--sky) auto;
		background-position:
			right calc(11rem - var(--forest) * 0.364),
			right calc(6.7rem - var(--sky) * 0.166),
			center calc(6.5rem - var(--sky) * 0.08),
			21% calc(8rem - var(--sky) * 0.08625),
			center top;
		background-repeat: no-repeat;
		mask-image: linear-gradient(black 30%, rgb(0 0 0 / 96%) 41%, rgb(0 0 0 / 24%) 73%, transparent);
	}
	.panorama::after {
		content: '';
		position: absolute;
		inset: 0;
		background: radial-gradient(
			ellipse 20% 30% at 50% 10.6rem,
			light-dark(#fff9, #101c3077),
			transparent
		);
	}
	@media (max-width: 62rem) {
		.panorama {
			--sky: 62rem;
			background-position:
				right -28rem,
				right -0.5rem,
				center 1.65rem,
				21% 1.8rem,
				center top;
		}
	}
	@media (max-width: 40rem) {
		.panorama::after {
			background: radial-gradient(
				ellipse 31% 19% at 50% 9rem,
				light-dark(#fffa, #101c3099),
				transparent
			);
		}
	}
	:global(html[data-theme='dark']) .panorama {
		background-image: var(--night);
	}
	@media (prefers-color-scheme: dark) {
		:global(html:not([data-theme])) .panorama {
			background-image: var(--night);
		}
	}
</style>
