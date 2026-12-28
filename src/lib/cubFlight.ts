import type { CubView } from './cubPose.js';
// Preparing a fresh WebGL context can stall the main thread for seconds.
// The desk prepares one worker during idle time. Never attach a second scene.
let pending: Worker | undefined;
let release: number | undefined;

function start() {
	if (
		typeof OffscreenCanvas === 'undefined' ||
		typeof Worker === 'undefined' ||
		typeof ImageBitmapRenderingContext === 'undefined'
	)
		return;
	try {
		return new Worker(new URL('./cub.worker.ts', import.meta.url), { type: 'module' });
	} catch {
		return;
	}
}

export function prepareCub() {
	if (pending) return;
	pending = start();
	if (!pending) return;
	pending.onerror = () => {
		pending?.terminate();
		pending = undefined;
	};
	release = window.setTimeout(() => {
		pending?.terminate();
		pending = undefined;
	}, 30000);
}

export function flyCub(
	canvas: HTMLCanvasElement,
	show: (transform: string) => void,
	fallback: () => void
) {
	clearTimeout(release);
	const worker = pending ?? start();
	pending = undefined;
	let active = true;
	let draw: (progress: number, departing: boolean, view: CubView) => void;
	let dispose: () => void;
	if (worker) {
		const surface = canvas.getContext('bitmaprenderer');
		if (!surface) {
			worker.terminate();
			fallback();
			return { draw: () => {}, dispose: () => {} };
		}
		let busy = false;
		let queued: [number, boolean, CubView] | undefined;
		dispose = () => worker.terminate();
		draw = (progress, departing, view) => {
			// Always draw the latest camera sample. Avoid accumulating stale frames.
			if (busy) {
				queued = [progress, departing, view];
				return;
			}
			busy = true;
			worker.postMessage({ width: canvas.width, progress, departing, view });
		};
		worker.onerror = () => {
			if (!active) return;
			active = false;
			worker.terminate();
			fallback();
		};
		worker.onmessage = ({ data }: { data: { bitmap: ImageBitmap; transform: string } }) => {
			if (!active) {
				data.bitmap.close();
				return;
			}
			surface.transferFromImageBitmap(data.bitmap);
			show(data.transform);
			busy = false;
			if (queued) {
				const sample = queued;
				queued = undefined;
				draw(...sample);
			}
		};
	} else {
		canvas.addEventListener('webglcontextlost', fallback, { once: true });
		let next: [number, boolean, CubView] | undefined;
		draw = (progress, departing, view) => {
			next = [progress, departing, view];
		};
		dispose = () => {};
		void import('./cubView.js')
			.then(({ cubView }) => {
				if (!active) return;
				const renderer = cubView(canvas);
				dispose = renderer.dispose;
				draw = (progress, departing, view) => show(renderer.draw(progress, departing, view));
				if (next) draw(...next);
			})
			.catch(fallback);
	}
	return {
		draw(progress: number, departing: boolean, view: CubView) {
			if (active) draw(progress, departing, view);
		},
		dispose() {
			if (active) {
				active = false;
				canvas.removeEventListener('webglcontextlost', fallback);
				dispose();
			}
		}
	};
}
