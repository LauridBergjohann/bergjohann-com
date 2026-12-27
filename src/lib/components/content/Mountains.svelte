<script lang="ts">
	import * as spatial from '@spatial-elements/sveltekit';
	import type { Component } from 'svelte';
	import { MediaQuery } from 'svelte/reactivity';
	import { artwork, colours, ridges, stars } from '#lib/landscape.js';
	let { display = false }: { display?: boolean } = $props();
	const uid = $props.id();
	const gradient = 'mountains-' + uid;
	// Approximate the baked monitor's post-exposure tones in CSS sRGB.
	const day = ['#d0947c', '#c0776f', '#984e5b', '#5d364f', '#1d2846', '#041424'];
	const night = ['#0d3a79', '#092b63', '#072351', '#071841', '#06142e', '#040d22'];
	const [cx, cy] = artwork.focus;
	const narrow = new MediaQuery('(orientation:portrait),(max-width:719px)');
	const [width, height] = artwork.resolution;
	type BackdropComponent = typeof spatial extends { SpatialBackdrop: infer T }
		? T
		: Component<Record<string, unknown>>;
	const Backdrop: BackdropComponent | undefined = Reflect.get(spatial, 'SpatialBackdrop');
</script>

{#if Backdrop}
	<Backdrop
		id="alpine"
		layout={!display && narrow.current ? { ...artwork, anchor: [0.8, 0.52] } : artwork}
		surface={display
			? { placementId: 'office', target: { material: 'Dusk' }, position: [0, 0, 0.0017] }
			: undefined}
		segments={16}
	>
		<svg {width} {height} overflow="visible" aria-hidden="true">
			<defs>
				<linearGradient id={gradient} x2="0" y2="666" gradientUnits="userSpaceOnUse">
					{#each colours.light.sky as colour, i (i)}
						<stop
							offset={i / 3}
							style:stop-color={'color-mix(in srgb, light-dark(' +
								colour +
								',' +
								colours.dark.sky[i] +
								') 91%, black)'}
						/>
					{/each}
				</linearGradient>
				<radialGradient id={gradient + '-glow'}>
					<stop stop-color="#fffce9" />
					<stop offset=".5" stop-color="#ffefd7" stop-opacity=".77" />
					<stop offset="1" stop-color="#ffdbb1" stop-opacity="0" />
				</radialGradient>
			</defs>
			<rect x="-800" y="-600" width="3200" height="1800" fill={'url(#' + gradient + ')'} />
			<g class="night" fill="#fff9dc">
				{#each stars as star, i (i)}
					<circle
						cx={star[0]}
						cy={star[1]}
						r={i % 3 === 0 ? 1.55 : 1}
						opacity={0.45 + (i % 5) / 9}
					/>
				{/each}
			</g>
			<g class="layer" style:--depth="0.8px" opacity=".91">
				<ellipse
					class="day"
					{cx}
					cy={cy + 10}
					rx="146"
					ry="153"
					fill={'url(#' + gradient + '-glow)'}
				/>
				<circle class="day" {cx} {cy} r={colours.light.radius} fill="#fff9dc" />
				<circle class="night" {cx} {cy} r={colours.dark.radius} fill="#fff9dc" />
			</g>
			{#each ridges as ridge, i (i)}
				<path
					class="layer"
					d={ridge.path}
					style:--depth={ridge.depth + 'px'}
					style:fill={'light-dark(' + day[i] + ',' + night[i] + ')'}
				/>
			{/each}
		</svg>
	</Backdrop>
{/if}

<style>
	:global([data-spatial-backdrop='alpine']),
	:global([data-backdrop-frame]) {
		color-scheme: light;
		--show-day: inline;
		--show-night: none;
	}
	:global(html[data-theme='dark'] [data-spatial-backdrop='alpine']),
	:global(html[data-theme='dark'] [data-backdrop-frame]) {
		color-scheme: dark;
		--show-day: none;
		--show-night: inline;
	}
	.night {
		display: var(--show-night);
	}
	.day {
		display: var(--show-day);
	}
	.layer {
		transform: translate(
			calc(var(--backdrop-x, 0) * var(--depth)),
			calc(var(--backdrop-y, 0) * var(--depth) * 0.48)
		);
		transition: transform 420ms ease-out;
	}
	:global(html[data-spatial-portal]) .layer {
		transition: none;
	}
	@media (prefers-reduced-motion: reduce) {
		.layer {
			transform: none;
			transition: none;
		}
	}
</style>
