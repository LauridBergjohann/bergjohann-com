<script lang="ts">
	import { layerUrls } from '#lib/alpine.js';
	let { display = false }: { display?: boolean } = $props();
	const day = layerUrls('light');
	const night = layerUrls('dark');
	const depths = [0, 0, 12, 48, 83, 0, 0];
</script>

<!-- Native CSS chooses just one set of URLs before hydration. The SVG uses
     the same files once its measured projection and all seven layers are ready. -->
<div class={['landscape', { display }]} aria-hidden="true">
	{#each day as url, i (url)}
		{#if !display || i < 5}
			<div
				class={{ ground: i >= 5, meadow: i === 5 }}
				style:--day={`url("${url}")`}
				style:--night={`url("${night[i]}")`}
				style:--lift={display ? 0 : depths[i]}
			></div>
		{/if}
	{/each}
</div>

<style>
	.landscape {
		position: absolute;
		inset: 0;
		overflow: hidden;
		pointer-events: none;
	}

	/* Chords of the curved monitor in the desk poster. */
	.display {
		container-type: size;
		inset: 382px auto auto 889px;
		width: 608px;
		height: 256px;
		clip-path: polygon(
			0 3px,
			153px 1px,
			301px 1px,
			452px 5px,
			608px 12px,
			595px 256px,
			445px 244px,
			300px 237px,
			156px 235px,
			9px 239px
		);
	}
	@media (orientation: portrait), (max-width: 719px) {
		.display {
			inset: 886px auto auto 389px;
			width: 277px;
			height: 119px;
			clip-path: polygon(
				0.1px 2.5px,
				35.1px 1.4px,
				69.4px 0.9px,
				103.4px 1px,
				137.2px 1.7px,
				171.1px 3px,
				205.5px 5px,
				240.4px 7.5px,
				276.3px 10.7px,
				271.7px 119px,
				237px 114.5px,
				203px 110.9px,
				169.7px 108.3px,
				136.8px 106.4px,
				103.9px 105.5px,
				70.9px 105.4px,
				37.6px 106px,
				3.7px 107.5px
			);
		}
	}
	/* While the live display forms the portal it owns the whole picture.
	   A newly mounted poster must not cover it while the SVG decodes. */
	:global([data-portal-destination]) .landscape,
	:global(.spatial-hero[data-ready='true']) .display {
		display: none;
	}
	/* Match composeAlpine at rest, including the overscan for camera motion. */
	.landscape > div {
		--unit: calc(max(100cqw / 2400, 100cqh / 1200) * 1.05);
		--focus: 21cqw;
		--y: clamp(100cqh - 1175 * var(--unit), 18cqh - 207 * var(--unit), -25 * var(--unit));
		position: absolute;
		width: calc(2400 * var(--unit));
		height: calc(1200 * var(--unit));
		left: clamp(100cqw - 2350 * var(--unit), var(--focus) - 505 * var(--unit), -50 * var(--unit));
		top: clamp(
			100cqh - 1175 * var(--unit),
			var(--y) - var(--lift) * var(--unit),
			-25 * var(--unit)
		);
		background: var(--day) center / 100% 100% no-repeat;
	}
	:global(html[data-theme='dark']) .landscape > div {
		background-image: var(--night);
	}
	@media (prefers-color-scheme: dark) {
		:global(html:not([data-theme])) .landscape > div {
			background-image: var(--night);
		}
	}
	.landscape > .ground {
		z-index: var(--spatial-foreground-z, 10);
		--unit: min(100cqw / 2350, 100cqh / 1270);
		left: calc(39.1cqw - 900 * var(--unit));
		top: calc(100cqh - 1190 * var(--unit));
	}
	.meadow::before {
		content: '';
		position: absolute;
		inset: 0;
		background: inherit;
		transform-origin: left;
		transform: translateX(1px) scaleX(-2);
	}
	@container (aspect-ratio < 28/25) {
		.landscape > div {
			--focus: 78cqw;
		}
		.landscape > .ground {
			--unit: min(100cqw / 1230, 100cqh / 2000);
			left: calc(27cqw - 900 * var(--unit));
		}
	}
</style>
