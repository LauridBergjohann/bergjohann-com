<script lang="ts">
	import { SpatialSurface } from '@spatial-elements/sveltekit';
	import { resolve } from '$app/paths';
	import type { PathnameWithSearchOrHash } from '$app/types';
	import type { CardItem } from '@page-sections/core';
	import type { Locale } from '#lib/i18n/locale.js';
	import Box from '@lucide/svelte/icons/box';
	import Gamepad from '@lucide/svelte/icons/gamepad-2';
	import Layers from '@lucide/svelte/icons/layers';
	import Grid from '@lucide/svelte/icons/layout-grid';
	import Zap from '@lucide/svelte/icons/zap';
	import ArrowUpRight from '@lucide/svelte/icons/arrow-up-right';
	import GamePreview from './GamePreview.svelte';

	let {
		projects,
		locale,
		prepare = false
	}: { projects: CardItem[]; locale: Locale; prepare?: boolean } = $props();
	const de = $derived(locale === 'de');
	const windows = [
		{ id: 'page-sections', icon: Layers, resolution: [400, 480] },
		{ id: 'spatial-elements', icon: Box, resolution: [400, 250] },
		{ id: 'b-different-games', icon: Gamepad, resolution: [400, 250] }
	] as const;
	const cards = $derived(
		windows.map((window) => ({
			...window,
			project: projects.find((item) => item.id === window.id)
		}))
	);
</script>

{#each cards as { id, icon: Icon, resolution, project } (id)}
	{#if project?.href}
		{#snippet face()}
			<span class="bar">
				<span class="lights" aria-hidden="true"></span>
				<Icon /><strong>{project.title}</strong>
				<ArrowUpRight />
			</span>
			{#if id === 'page-sections'}
				<span class="site" aria-hidden="true">
					<span class="banner">
						{de ? 'Modulare Seitenabschnitte' : 'Modular page sections'}
					</span>
					<span class="features">
						<span><Layers />{de ? 'Flexibel' : 'Flexible'}</span>
						<span><Grid />Modular</span>
						<span><Zap />{de ? 'Effizient' : 'Efficient'}</span>
					</span>
					<span class="tiles"><span></span><span></span><span></span></span>
				</span>
			{:else if id === 'spatial-elements'}
				<span class="model" aria-hidden="true">
					<span class="grid"></span>
					<span class="axes"></span>
					<span class="plane"></span>
					<span class="inspector">
						<b>Transform</b><span>X</span><span>Y</span><span>Z</span>
					</span>
				</span>
			{:else}
				<GamePreview />
			{/if}
		{/snippet}
		<div class={['project', id]} data-portal-reveal={prepare ? undefined : ''}>
			{#if prepare}
				<div style:aspect-ratio={resolution.join(' / ')} style:container-type="inline-size">
					<div class="face">{@render face()}</div>
				</div>
			{:else}
				<SpatialSurface {id} projection="backdrop" {resolution} interactive>
					<a
						class="face"
						href={resolve(project.href as PathnameWithSearchOrHash)}
						aria-label={project.title}
					>
						{@render face()}
					</a>
				</SpatialSurface>
			{/if}
		</div>
	{/if}
{/each}

<style>
	.project {
		position: absolute;
		--portal-reveal: clamp(0, (var(--portal-time, 1) - var(--enter)) * 6, 1);
		translate: calc(var(--backdrop-x, 0) * var(--depth))
			calc(var(--backdrop-y, 0) * var(--depth) * 0.45);
		z-index: 2;
		transform: translate(-50%, -50%) perspective(1200px) rotateY(var(--turn)) rotateZ(var(--tilt));
	}
	.page-sections {
		--depth: min(1.12vw, 22px);
		--enter: 0.66;
		--turn: -12deg;
		--tilt: 2.5deg;
		left: 60%;
		top: 52%;
		width: min(21vw, 48cqh);
		z-index: 3;
	}
	.spatial-elements {
		--depth: min(0.75vw, 16px);
		--enter: 0.74;
		--turn: -16deg;
		--tilt: -4deg;
		left: 82.5%;
		top: 32.5%;
		width: min(27vw, 55cqh);
	}
	.b-different-games {
		--depth: min(0.92vw, 18px);
		--enter: 0.82;
		--turn: -12deg;
		--tilt: 2.5deg;
		left: 82.5%;
		top: 70%;
		width: min(24.5vw, 49cqh);
	}
	.project:is(:hover, :focus-within) {
		z-index: 4;
	}
	.face {
		display: grid;
		grid-template-rows: max(11cqw, 17px) 1fr;
		width: 100%;
		height: 100%;
		box-sizing: border-box;
		overflow: hidden;
		border: max(1px, 0.5cqw) solid #566666;
		border-radius: 4cqw;
		background: #1c282b;
		color: #fcfdff;
		line-height: 1.15;
		text-decoration: none;
		box-shadow:
			0 3cqw 6cqw -1cqw #0d243678,
			0 1cqw 2cqw #00172844,
			inset 0 1px #fff3;
		transform-origin: 50% 70%;
	}
	@media (prefers-reduced-motion: reduce) {
		.project {
			translate: none;
		}
	}
	@media (hover: hover) and (prefers-reduced-motion: no-preference) {
		:global(html:not([data-spatial-portal])) a:hover {
			transform: translateY(-1.6cqw) scale(1.035);
		}
	}
	@media (prefers-reduced-motion: no-preference) {
		:global(html:not([data-spatial-portal])) .project {
			transition: translate 160ms ease-out;
		}
		:global(html:not([data-spatial-portal])) a {
			transition: transform 150ms ease-out;
		}
	}
	.bar {
		display: flex;
		align-items: center;
		gap: 2cqw;
		padding: 0 3cqw;
		font-size: max(5.2cqw, 10px);
		white-space: nowrap;
	}
	.bar :global(svg) {
		width: 1.1em;
		height: 1.1em;
	}
	.bar :global(svg:last-child) {
		margin-left: auto;
	}
	.lights {
		width: 2.7cqw;
		height: 2.7cqw;
		border-radius: 100%;
		margin-right: 9.5cqw;
		background: #ff6257;
		box-shadow:
			4cqw 0 #ffbc34,
			8cqw 0 #27d35b;
	}
	.page-sections .face {
		background: #faf9f5;
		border-color: #fff;
		color: #112527;
	}
	.page-sections .bar {
		font-size: max(5.8cqw, 10px);
	}
	.page-sections .bar :global(svg:first-of-type),
	.features :global(svg) {
		color: #00836a;
	}
	.site {
		display: grid;
		grid-template-rows: 52% 25% 23%;
		min-height: 0;
	}
	.banner {
		display: flex;
		align-items: center;
		padding: 0 32% 5% 6%;
		text-align: left;
		font-size: 6.4cqw;
		font-weight: 780;
		letter-spacing: -0.04em;
		color: white;
		background:
			linear-gradient(100deg, #003c37 0%, #00534394 55%, transparent 93%),
			url('/images/hobbies/sailing.webp') center 53% / cover;
	}
	.features,
	.tiles {
		display: grid;
		grid-template-columns: repeat(3, 1fr);
		gap: 3%;
		margin: 0 4% 4%;
	}
	.features {
		margin-top: -9%;
		font-size: 3.75cqw;
		font-weight: 750;
	}
	.features span,
	.tiles span {
		border-radius: 1.5cqw;
		box-shadow: 0 1cqw 2cqw #0002;
	}
	.features span {
		display: flex;
		flex-direction: column;
		justify-content: center;
		align-items: center;
		gap: 2cqw;
		background: #fff;
	}
	.features :global(svg) {
		height: 7cqw;
		width: 7cqw;
	}
	.features span::after {
		content: '';
		width: 62%;
		height: 1.2cqw;
		margin: 1cqw 0 2cqw;
		background: #d2d7d4;
		box-shadow: 0 2.4cqw #e6e9e9;
	}
	.tiles span {
		background: url('/images/hobbies/sailing.webp') center / cover;
	}
	.tiles span:nth-child(2) {
		background:
			linear-gradient(150deg, #ffbc7f, #b4597f66),
			url('/images/projects/reel-detail-pages.webp') center / cover;
	}
	.tiles span:last-child {
		background-image: url('/images/projects/reel-foundations.webp');
	}
	.model {
		isolation: isolate;
		position: relative;
		overflow: hidden;
		background: radial-gradient(at 48% 42%, #4a6568, #14292f);
	}
	.grid {
		position: absolute;
		inset: -70%;
		background-image:
			linear-gradient(#a2bfc945 1px, transparent 1px),
			linear-gradient(90deg, #a2bfc945 1px, transparent 1px);
		background-size: 8cqw 8cqw;
		transform: perspective(110cqw) rotateX(60deg) rotateZ(35deg);
	}
	.axes {
		position: absolute;
		left: 45%;
		top: 6%;
		width: 0.5cqw;
		height: 83%;
		background: #79ed57;
	}
	.axes::before,
	.axes::after {
		content: '';
		position: absolute;
		top: 80%;
		left: -46cqw;
		width: 92cqw;
		height: 0.5cqw;
		transform: rotate(15deg);
		background: #ff675b;
	}
	.axes::after {
		transform: rotate(-25deg);
		background: #00c1ff;
	}
	.plane {
		position: absolute;
		left: -2%;
		top: -24%;
		width: 112%;
		aspect-ratio: 3/2;
		background: url('/images/projects/spatial-elements.webp') center / contain;
		/* Follow the aircraft outline in the existing project artwork. */
		clip-path: polygon(
			8.7% 68.5%,
			9.5% 66%,
			11.7% 63.5%,
			15.3% 61%,
			24.8% 54.8%,
			23% 52.5%,
			22.5% 55.3%,
			20.7% 55%,
			20.3% 52.8%,
			21.2% 51.3%,
			19% 48.5%,
			13.3% 48.5%,
			12.5% 47.5%,
			13% 46%,
			17.5% 43.5%,
			17.3% 36.5%,
			18.2% 33.5%,
			19.7% 32.3%,
			21.5% 33.8%,
			24.2% 39.5%,
			27.5% 39%,
			28.8% 40.5%,
			26.5% 42.5%,
			28.5% 44.3%,
			28.8% 41.8%,
			31% 39.3%,
			33.2% 36.5%,
			37.2% 34%,
			40% 33.8%,
			42.2% 35.3%,
			43.2% 38%,
			46.5% 38.8%,
			47.3% 32.3%,
			48.5% 29.8%,
			50.2% 29.8%,
			50.8% 32.3%,
			50.3% 38.5%,
			57.3% 35%,
			62.7% 33.3%,
			65.2% 34%,
			66% 35.5%,
			65.3% 38.5%,
			63.5% 40.8%,
			52.5% 48.8%,
			52.3% 52%,
			56% 56.8%,
			56.8% 59.8%,
			56.2% 62.3%,
			54.8% 62.5%,
			51.2% 59.5%,
			48.7% 62.8%,
			50.7% 63.8%,
			51.8% 66.8%,
			52% 71%,
			51% 74%,
			49% 75.3%,
			47% 73.5%,
			46% 69.5%,
			40.5% 65.3%,
			44.5% 67%,
			45.8% 67%,
			44.2% 63.3%,
			39.3% 63%,
			38.2% 64%,
			36.8% 63.5%,
			33.2% 72%,
			33.8% 75.5%,
			33.5% 78.8%,
			32.2% 81.3%,
			30.2% 82%,
			28.7% 80.5%,
			27.7% 76.8%,
			27.7% 73%,
			28.3% 70.8%,
			30.3% 69.5%,
			31% 62.8%,
			33.3% 62.3%,
			33.2% 66.8%,
			35.2% 61.8%,
			30.8% 63%,
			18.2% 69.5%,
			13.3% 71.5%,
			10.7% 71.3%,
			9.2% 70%
		);
	}
	.inspector {
		position: absolute;
		right: 1%;
		top: 3%;
		bottom: 3%;
		width: 19%;
		padding: 3% 2%;
		font: 2.6cqw monospace;
		background: #17252ae6;
		text-align: left;
	}
	.inspector span {
		display: block;
		margin-top: 3cqw;
		background: #435358;
		padding: 1cqw;
		border-radius: 0.7cqw;
	}
	.inspector span::after {
		content: '0.0';
		float: right;
	}
	@media (orientation: portrait), (max-width: 719px) {
		.project {
			width: min(38vw, 216px);
			left: 75%;
			--turn: -6deg;
			--tilt: 1deg;
		}
		.page-sections {
			top: auto;
			bottom: min(61vw, 20rem);
			left: 77%;
			width: min(32vw, 165px);
			transform: translateX(-50%) rotate(-3deg);
		}
		.spatial-elements {
			top: auto;
			bottom: min(32vw, 10.5rem);
			transform: translateX(-50%) rotate(-2deg);
		}
		.b-different-games {
			top: auto;
			bottom: min(5vw, 1.5rem);
			transform: translateX(-50%) rotate(2deg);
		}
		.lights {
			display: none;
		}
		.bar {
			font-size: clamp(9px, 2.4vw, 14px);
		}
	}
</style>
