<script lang="ts">
	import { SpatialBackdrop } from '@spatial-elements/sveltekit';
	import { onMount } from 'svelte';
	import { themePreference } from '#lib/theme.js';
	import { alpine, panel, composeAlpine, layerUrls } from '#lib/alpine.js';
	let { display = false }: { display?: boolean } = $props();
	const uid = $props.id();
	const meadow = 'meadow-' + uid;
	const names = ['sky', 'sun', 'distant', 'mist', 'forest'] as const;
	const depth = [0, 0.8, 3, 7, 12];
	let urls = $state<string[]>([]);
	let group: SVGGElement;
	let decoded = $state(false);
	onMount(() => {
		let sequence = 0;
		const stop = themePreference.subscribe((mode) => {
			const generation = ++sequence;
			decoded = false;
			urls = layerUrls(mode);
			queueMicrotask(async () => {
				try {
					if (generation !== sequence) return;
					const images = Array.from(group.querySelectorAll('image'));
					// WebKit and older DOM typings may omit SVGImageElement.decode.
					const decode = (image: SVGImageElement) => {
						if ('decode' in image && typeof image.decode === 'function') return image.decode();
						const bitmap = new Image();
						bitmap.src = image.href.baseVal;
						return bitmap.decode();
					};
					await Promise.all(images.map(decode));
					if (generation === sequence) decoded = images.length === 7;
				} catch {
					// Navigation remains native when a bitmap could not be decoded.
				}
			});
		});
		return () => {
			sequence++;
			stop();
		};
	});
</script>

<SpatialBackdrop
	id="alpine"
	layout={alpine}
	compose={composeAlpine}
	displayResolution={panel}
	surface={display
		? { placementId: 'office', target: { material: 'Dusk' }, position: [0, 0, 0.0017] }
		: undefined}
	segments={16}
>
	<svg width="2400" height="1200" overflow="visible" aria-hidden="true">
		<g bind:this={group} data-portal-decoded={decoded}>
			{#each names as name, index (name)}
				<g data-backdrop-plane={name}>
					<g class="layer" style:--depth={depth[index] + 'px'}>
						<image href={urls[index]} width="2400" height="1200" />
					</g>
				</g>
			{/each}
			<g data-backdrop-plane="ground">
				<g class="layer" style:--depth="16px">
					<!-- Extend the edge on wide screens without rasterizing a mask per display strip. -->
					<use href={'#' + meadow} transform="translate(1 0) scale(-2 1)" />
					<image id={meadow} href={urls[5]} width="2400" height="1200" />
					<image href={urls[6]} width="2400" height="1200" />
				</g>
			</g>
		</g>
	</svg>
</SpatialBackdrop>

<style>
	.layer {
		transform: translate(
			calc(var(--backdrop-x, 0) * var(--depth)),
			calc(var(--backdrop-y, 0) * var(--depth) * 0.45)
		);
	}
	:global(html:not([data-spatial-portal])) .layer {
		transition: transform 160ms ease-out;
	}
	@media (prefers-reduced-motion: reduce) {
		.layer {
			transform: none;
			transition: none !important;
		}
	}
</style>
