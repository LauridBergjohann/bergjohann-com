// Run against already built previews. Pass a second origin to alternate A/B runs.
import { chromium } from 'playwright';
import { mkdir, writeFile } from 'node:fs/promises';

const origins = process.argv.slice(2);
if (!origins.length) throw Error('Pass one or two preview origins.');
const routes = {
	desk: '/de',
	garage: '/de/werkstatt',
	bench: '/de/modellbau',
	bricks: '/de/modellbau/brick-design',
	camper: '/de/werkstatt/vw-t3-california',
	pickup: '/de/modellbau/brick-design/brick-police-micro'
};
const names = process.env.SCENES?.split(',') ?? Object.keys(routes);
const rounds = Number(process.env.ROUNDS ?? 3);
const dir = process.env.BENCH_OUT ?? '.artifacts/spatial-performance';
const viewport = { width: 1920, height: 900 };
await mkdir(dir, { recursive: true });

function instrument() {
	performance.setResourceTimingBufferSize(2000);
	const stats = (window.renderStats = { draws: 0, triangles: 0 });
	for (const key of ['drawIndexed', 'draw', 'drawIndirect', 'drawIndexedIndirect']) {
		const proto = GPURenderPassEncoder.prototype;
		const run = proto[key];
		proto[key] = function (...args) {
			stats.draws++;
			if (typeof args[0] === 'number') stats.triangles += (args[0] * (args[1] ?? 1)) / 3;
			return run.apply(this, args);
		};
	}
	const submit = GPUQueue.prototype.submit;
	GPUQueue.prototype.submit = function (...args) {
		stats.queue = this;
		return submit.apply(this, args);
	};
	const get = navigator.gpu.requestAdapter.bind(navigator.gpu);
	navigator.gpu.requestAdapter = async (...args) => {
		const adapter = await get(...args);
		if (adapter?.info) stats.adapter = [adapter.info.vendor, adapter.info.architecture];
		return adapter;
	};
	const observer = new MutationObserver(() => {
		if (
			!document.querySelector(
				'[data-spatial-hero][data-ready=true], [data-stage-page-ready]:not(:has([data-spatial-hero]))'
			)
		)
			return;
		if (!stats.queue) return;
		stats.ready = performance.now();
		observer.disconnect();
	});
	observer.observe(document, { subtree: true, attributes: true, childList: true });
}

async function sample(detail) {
	const meter = window.renderStats;
	const canvas = document.querySelector('[data-spatial-hero] canvas.loaded');
	const box = canvas?.getBoundingClientRect();
	const target = detail ? document.elementFromPoint(innerWidth * 0.4, innerHeight * 0.54) : canvas;
	const samples = [];
	let previous;
	for (let i = 0; i < 80; i++) {
		const clientX = detail
			? innerWidth * 0.4 + 110 * Math.sin(i / 9)
			: box.left + box.width * (0.5 + 0.25 * Math.sin(i / 9));
		const clientY = detail ? innerHeight * 0.54 : box.top + box.height * 0.32;
		target.dispatchEvent(
			new PointerEvent('pointermove', {
				pointerType: 'mouse',
				pointerId: 1,
				isPrimary: true,
				buttons: detail ? 1 : 0,
				clientX,
				clientY,
				bubbles: true
			})
		);
		await new Promise(requestAnimationFrame);
		const now = performance.now();
		if (meter.draws) {
			if (i >= 12 && previous !== undefined)
				samples.push([now - previous, meter.draws, Math.round(meter.triangles)]);
			previous = now;
		}
		meter.draws = 0;
		meter.triangles = 0;
	}
	await meter.queue.onSubmittedWorkDone();
	const quantile = (col, q) =>
		samples.map((s) => s[col]).sort((a, b) => a - b)[Math.floor(q * samples.length)];
	const entries = performance.getEntriesByType('resource');
	const glbs = entries
		.filter((a) => /\.glb($|\?)/.test(a.name))
		.map((a) => [new URL(a.name).pathname, a.encodedBodySize]);
	const api = entries.filter((a) => a.name.includes('/api/')).map((a) => new URL(a.name).pathname);
	return {
		adapter: meter.adapter,
		readyMs: meter.ready,
		samples,
		median: quantile(0, 0.5),
		p90: quantile(0, 0.9),
		draws: quantile(1, 0.5),
		triangles: quantile(2, 0.5),
		glbBytes: glbs.reduce((n, a) => n + a[1], 0),
		glbs,
		api
	};
}

const browser = await chromium.launch({ channel: process.env.CHANNEL ?? 'chrome' });
try {
	for (let round = 0; round < rounds; round++)
		for (const scene of names) {
			if (!Object.hasOwn(routes, scene)) throw Error('Unknown scene ' + scene);
			const detail = ['camper', 'pickup'].includes(scene);
			for (const origin of round % 2 ? [...origins].reverse() : origins) {
				const page = await browser.newPage({
					viewport,
					deviceScaleFactor: 1,
					colorScheme: 'light',
					reducedMotion: 'no-preference'
				});
				const errors = [];
				page.on('pageerror', (e) => errors.push(e.message));
				const label = [new URL(origin).port, scene, round + 1].join('-');
				try {
					await page.addInitScript(instrument);
					await page.goto(new URL(routes[scene], origin).href, {
						waitUntil: 'domcontentloaded',
						timeout: 90000
					});
					await page.waitForSelector(
						detail ? '[data-stage-page-ready]' : '[data-spatial-hero][data-ready=true]',
						{ timeout: 90000, state: 'attached' }
					);
					await page.evaluate(() => document.fonts.ready);
					await page.waitForTimeout(5400);
					await page.evaluate(() => window.renderStats.queue.onSubmittedWorkDone());
					if (!round) await page.screenshot({ path: dir + '/' + label + '.png' });
					if (detail) {
						await page.mouse.move(viewport.width * 0.4, viewport.height * 0.54);
						await page.mouse.down();
					}
					const stats = await page.evaluate(sample, detail);
					if (detail) await page.mouse.up();
					if (stats.samples.length < 40) errors.push('Insufficient active frames');
					if (errors.length) process.exitCode = 1;
					await writeFile(
						dir + '/' + label + '.json',
						JSON.stringify(
							{ scene, origin, round, viewport, browser: browser.version(), errors, ...stats },
							null,
							2
						)
					);
					console.log(
						label,
						stats.samples.length,
						stats.median,
						stats.p90,
						stats.draws,
						stats.triangles,
						stats.glbBytes,
						errors
					);
				} catch (e) {
					console.error(label, errors, String(e));
					process.exitCode = 1;
				} finally {
					await page.close();
				}
			}
		}
} finally {
	await browser.close();
}
