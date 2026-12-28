<script lang="ts">
	import { onMount } from 'svelte';
	import type { cubView } from '#lib/cubView.js';

	let canvas: HTMLCanvasElement;
	let carrier: HTMLDivElement;
	let ready = $state(false);
	let live = $state(false);

	onMount(() => {
		const scene = carrier.closest('.scene')!;
		let view: ReturnType<typeof cubView> | undefined;
		let progress = 1,
			x = 0,
			y = 0;
		let active = true;
		function draw() {
			if (!view) return;
			carrier.style.transform = view.draw(progress, x, y);
		}
		function fly(event: Event) {
			const t = (event as CustomEvent<number>).detail;
			const u = Math.max(0, Math.min(1, (t - 0.08) / 0.7));
			// Match velocity with the camera before revealing the panel behind us.
			const next = u * (1 + u - u * u);
			if (next === progress) return;
			progress = next;
			draw();
		}
		function move(event: Event) {
			({ x, y } = (event as CustomEvent<{ x: number; y: number }>).detail);
			draw();
		}
		function fallback() {
			live = false;
			view?.dispose();
			view = undefined;
			carrier.style.removeProperty('transform');
		}
		scene.addEventListener('spatialportalframe', fly);
		scene.addEventListener('spatialbackdropmove', move);
		canvas.addEventListener('webglcontextlost', fallback);
		if (matchMedia('(prefers-reduced-motion: reduce)').matches) ready = true;
		else
			void import('#lib/cubView.js')
				.then(({ cubView }) => {
					if (!active) return;
					// Bound both multisampling and the preserved return snapshot on phones.
					const width = Math.min(800, Math.max(320, carrier.offsetWidth * devicePixelRatio * 1.25));
					canvas.width = Math.ceil(width / 8) * 8;
					canvas.height = (canvas.width * 5) / 8;
					view = cubView(canvas);
					draw();
					live = true;
				})
				.catch(fallback)
				.finally(() => {
					ready = true;
				});
		return () => {
			active = false;
			scene.removeEventListener('spatialportalframe', fly);
			scene.removeEventListener('spatialbackdropmove', move);
			canvas.removeEventListener('webglcontextlost', fallback);
			view?.dispose();
		};
	});
</script>

<div bind:this={carrier} class={{ live }} data-portal-ready={ready}>
	<img src="/images/projects/carbon-cub.webp" alt="" width="960" height="600" />
	<canvas bind:this={canvas} data-portal-snapshot width="800" height="500"></canvas>
</div>

<style>
	div {
		position: absolute;
		width: 123%;
		top: -3%;
		left: -16%;
		aspect-ratio: 8/5;
		pointer-events: none;
		filter: drop-shadow(0 6px 5px #06141f59);
	}
	img,
	canvas {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
	}
	.live img,
	div:not(.live) canvas {
		visibility: hidden;
	}
	/* Back fades the submitted pose into the scene instead of reversing the aircraft. */
	:global([data-portal-copy]) div,
	div:not(.live) {
		opacity: clamp(0, calc((var(--portal-time, 1) - 0.56) / 0.23), 1);
	}
</style>
