<script lang="ts">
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
		function place(event: Event) {
			view = (event as CustomEvent<CubView>).detail;
			update(cubProjection(view));
			renderer.draw(progress, false, view);
		}
		panel.addEventListener('spatialplaneview', place);
		function fly(event: Event) {
			const t = (event as CustomEvent<number>).detail;
			const u = Math.max(0, Math.min(1, (t - 0.04) / 0.74));
			const next = u * (1 + u - u * u);
			if (next === progress) return;
			progress = next;
			renderer.draw(progress, false, view);
		}
		function transfer(event: Event) {
			if (!live) return;
			const { target, signal } = (
				event as CustomEvent<{ target: HTMLCanvasElement; signal: AbortSignal }>
			).detail;
			current = target.parentElement!;
			transferred = true;
			target.replaceWith(canvas);
			signal.addEventListener('abort', renderer.dispose, { once: true });
			const scene = current.closest('.scene')!;
			current.closest('[data-spatial-eye]')?.addEventListener(
				'spatialplaneview',
				(event) => {
					view = (event as CustomEvent<CubView>).detail;
				},
				{ signal }
			);
			let previous = -1;
			scene.addEventListener(
				'spatialportalreturn',
				(event) => {
					const time = (event as CustomEvent<number>).detail;
					const u = Math.min(1, time / 0.62);
					if (u === previous) return;
					previous = u;
					current.style.visibility = u === 1 ? 'hidden' : '';
					if (u < 1) renderer.draw(u * u * (2 - u), true, view);
				},
				{ signal }
			);
		}
		scene.addEventListener('spatialportalframe', fly);
		canvas.addEventListener('spatialportaltransfer', transfer);
		return () => {
			panel.removeEventListener('spatialplaneview', place);
			scene.removeEventListener('spatialportalframe', fly);
			canvas.removeEventListener('spatialportaltransfer', transfer);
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
	.aircraft:not(.live) {
		opacity: clamp(0, calc((var(--portal-time, 1) - 0.56) / 0.23), 1);
	}
</style>
