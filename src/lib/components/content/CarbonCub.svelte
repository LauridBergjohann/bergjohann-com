<script lang="ts">
	import { onSpatialPortal } from '@spatial-elements/sveltekit';
	import { compositionProgress } from '@spatial-elements/core/spatial-element/composition';
	import { aircraftArrival, aircraftDeparture } from '#lib/softwareComposition.js';
	import { flyCub } from '#lib/cubFlight.js';
	import { onMount } from 'svelte';
	import { preview, bufferSpan, cubProjection, type CubView } from '#lib/cubPose.js';
	let { update }: { update: (geometry: ReturnType<typeof cubProjection>) => void } = $props();
	let canvas: HTMLCanvasElement;
	let carrier: HTMLSpanElement;
	let ready = $state(false);
	let live = $state(false);

	onMount(() => {
		if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
			ready = true;
			return;
		}
		const scene = carrier.closest('.scene')!;
		const width = Math.min(1120, Math.max(360, carrier.offsetWidth * devicePixelRatio * 1.8));
		canvas.width = Math.ceil(width / 8) * 8;
		canvas.height = (canvas.width * 5) / 8;

		let current: HTMLElement = carrier;
		let transferred = false;
		let progress = document.documentElement.dataset.portalDirection === 'forward' ? 0 : 1;
		const renderer = flyCub(
			canvas,
			(transform) => {
				current.style.transform = transform;
				ready = live = true;
			},
			() => {
				current.style.removeProperty('transform');
				current.classList.remove('live');
				ready = true;
				live = false;
			}
		);
		let view: CubView = preview;
		const panel = carrier.closest<HTMLElement>('[data-spatial-eye]')!;
		const stopView = onSpatialPortal(panel, 'spatialplaneview', (next) => {
			view = next;
			update(cubProjection(view));
			renderer.draw(progress, false, view);
		});
		const stopFlight = onSpatialPortal(scene, 'spatialportalframe', (t) => {
			const next = compositionProgress(t, aircraftArrival);
			if (next === progress) return;
			progress = next;
			renderer.draw(progress, false, view);
		});
		const stopTransfer = onSpatialPortal(canvas, 'spatialportaltransfer', ({ target, signal }) => {
			if (!live) return;
			current = target.parentElement!;
			transferred = true;
			target.replaceWith(canvas);
			const stopReturnView = onSpatialPortal(
				current.closest('[data-spatial-eye]')!,
				'spatialplaneview',
				(next) => {
					view = next;
				}
			);
			let previous = -1;
			const stopReturn = onSpatialPortal(
				current.closest('.scene')!,
				'spatialportalreturn',
				(time) => {
					const u = compositionProgress(time, aircraftDeparture);
					if (u === previous) return;
					previous = u;
					current.style.visibility = u === 1 ? 'hidden' : '';
					if (u < 1) renderer.draw(u, true, view);
				}
			);
			signal.addEventListener(
				'abort',
				() => {
					stopReturnView();
					stopReturn();
					renderer.dispose();
				},
				{ once: true }
			);
		});
		return () => {
			stopView();
			stopFlight();
			stopTransfer();
			if (!transferred) renderer.dispose();
		};
	});
</script>

<span
	bind:this={carrier}
	class={['aircraft', { live }]}
	style:--span={bufferSpan}
	data-portal-ready={ready}
	aria-hidden="true"
>
	<img src="/images/projects/carbon-cub.webp" alt="" width="960" height="600" />
	<canvas bind:this={canvas} data-portal-snapshot width="800" height="500"></canvas>
</span>

<style>
	.aircraft {
		position: absolute;
		width: calc(var(--span) * 100%);
		top: calc((1 - var(--span)) * 50% + 13.12%);
		left: calc((1 - var(--span)) * 50% - 19.7%);
		aspect-ratio: 8/5;
		pointer-events: none;
	}
	.aircraft.live {
		left: calc((1 - var(--span)) * 50%);
		top: calc((1 - var(--span)) * 50%);
	}
	img,
	canvas {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
	}
	.live img,
	.aircraft:not(.live) canvas {
		visibility: hidden;
	}
</style>
