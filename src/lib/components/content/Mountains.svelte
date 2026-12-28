<script lang="ts">
	import { SpatialBackdrop, type SpatialScene } from '@spatial-elements/sveltekit';
	import { onMount } from 'svelte';
	import { themePreference } from '#lib/theme.js';
	import AlpinePoster from './AlpinePoster.svelte';
	import { alpine, panel, alpineCamera, composeAlpine, layerUrls } from '#lib/alpine.js';
	let { display = false, returnScene }: { display?: boolean; returnScene?: SpatialScene } =
		$props();
	const uid = $props.id();
	const meadow = 'meadow-' + uid;
	const names = ['sky', 'sun', 'distant', 'mist', 'forest'] as const;
	// The mountains recede beyond the windows and Birka. Amplitudes are measured in the original 2400 px artwork.
	const depth = [-41, -38, -33, -24, -14];
	let urls = $state<string[]>([]);
	let group: SVGGElement;
	let foreground = $state<SVGGElement>();
	let decoded = $state(false);
	let settled = $state(false);
	onMount(() => {
		let sequence = 0;
		const stop = themePreference.subscribe((mode) => {
			const generation = ++sequence;
			decoded = false;
			settled = false;
			urls = layerUrls(mode);
			queueMicrotask(async () => {
				try {
					if (generation !== sequence) return;
					const images = [
						...group.querySelectorAll('image'),
						...(foreground?.querySelectorAll('image') ?? [])
					];
					// WebKit and older DOM typings may omit SVGImageElement.decode.
					const decode = (image: SVGImageElement) => {
						if ('decode' in image && typeof image.decode === 'function') return image.decode();
						const bitmap = new Image();
						bitmap.src = image.href.baseVal;
						return bitmap.decode();
					};
					await Promise.all(images.map(decode));
					if (generation === sequence) decoded = images.length === (display ? 5 : 7);
				} catch {
					// Keep the poster when a bitmap could not be decoded.
				} finally {
					if (generation === sequence) settled = true;
				}
			});
		});
		return () => {
			sequence++;
			stop();
		};
	});
</script>

{#if display || !decoded}
	<AlpinePoster {display} />
{/if}
{#snippet front()}
	<g bind:this={foreground} style:visibility={decoded ? undefined : 'hidden'}>
		<g data-backdrop-plane="ground">
			<g class="layer" style:--depth="0px">
				<!-- Extend the edge on wide screens without rasterizing a mask per display strip. -->
				<use href={'#' + meadow} transform="translate(1 0) scale(-2 1)" />
				<image id={meadow} href={urls[5]} width="2400" height="1200" />
				<image href={urls[6]} width="2400" height="1200" />
			</g>
		</g>
	</g>
{/snippet}
<SpatialBackdrop
	foreground={display ? undefined : front}
	id="alpine"
	{returnScene}
	layout={alpine}
	compose={composeAlpine}
	camera={display ? undefined : alpineCamera}
	displayResolution={panel}
	surface={display
		? { placementId: 'office', target: { material: 'Dusk' }, position: [0, 0, 0.0017] }
		: undefined}
	segments={8}
>
	<svg
		width="2400"
		height="1200"
		overflow="visible"
		aria-hidden="true"
		style:visibility={!display && !decoded ? 'hidden' : undefined}
	>
		<g bind:this={group} data-portal-decoded={decoded} data-portal-ready={settled}>
			{#each names as name, index (name)}
				<g data-backdrop-plane={name}>
					<g class="layer" style:--depth={depth[index] + 'px'}>
						<image href={urls[index]} width="2400" height="1200" />
					</g>
				</g>
			{/each}
		</g>
	</svg>
</SpatialBackdrop>

<style>
	/* The static panorama places the sun (or moon) in a different crop.
	   Let the display's light recede just before the new sky is revealed. */
	[data-backdrop-plane='sun'] {
		opacity: clamp(0, calc(3.2 - var(--spatial-html-progress, 0) * 5.5), 1);
	}
	.layer {
		transform: translate(
			calc(var(--backdrop-x, 0) * var(--depth)),
			calc(var(--backdrop-y, 0) * var(--depth) * 0.45)
		);
	}
	@media (prefers-reduced-motion: reduce) {
		.layer {
			transform: none;
		}
	}
</style>
