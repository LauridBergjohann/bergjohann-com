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
	import WindowBar from './WindowBar.svelte';
	import { grid, axes } from '#lib/cubPose.js';
	import CarbonCub from './CarbonCub.svelte';
	import GamePreview from './GamePreview.svelte';

	let { projects, locale }: { projects: CardItem[]; locale: Locale } = $props();
	const de = $derived(locale === 'de');
	const windows = [
		{ id: 'page-sections', icon: Layers, resolution: [400, 480], reveal: '0.60 0.84' },
		{ id: 'spatial-elements', icon: Box, resolution: [400, 250], reveal: '0.79 1' },
		{ id: 'b-different-games', icon: Gamepad, resolution: [400, 250], reveal: '0.69 0.93' }
	] as const;
	const cards = $derived(
		windows.map((window) => ({
			...window,
			project: projects.find((item) => item.id === window.id)
		}))
	);
</script>

{#each cards as { id, icon: Icon, resolution, project, reveal } (id)}
	{#if project?.href}
		{#snippet face()}
			<WindowBar icon={Icon} title={project.title} />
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
					<svg class="work-plane" viewBox="0 0 400 250" fill="none">
						<path d={grid} stroke="#b5dae745" stroke-width=".75" />
						{#each axes as path, i (path)}
							<path d={path} stroke={['#ff675b', '#79ed57', '#00c1ff'][i]} stroke-width="1.6" />
						{/each}
					</svg>
					<span class="inspector">
						<b>Transform</b><span>X</span><span>Y</span><span>Z</span>
					</span>
				</span>
			{:else}
				<GamePreview />
			{/if}
		{/snippet}
		<div
			class={['project', id]}
			data-portal-reveal={id === 'spatial-elements' ? undefined : reveal}
			data-portal-motion={id === 'spatial-elements' ? '' : undefined}
		>
			<SpatialSurface {id} projection="backdrop" {resolution} interactive>
				<a
					class={['face', { framed: id !== 'spatial-elements' }]}
					href={resolve(project.href as PathnameWithSearchOrHash)}
					aria-label={project.title}
				>
					{#if id === 'spatial-elements'}
						<span class="panel" data-portal-reveal={reveal}>{@render face()}</span>
						<CarbonCub />
					{:else}{@render face()}{/if}
				</a>
			</SpatialSurface>
		</div>
	{/if}
{/each}

<style>
	.project {
		position: absolute;
		will-change: transform, opacity;
		translate: calc(var(--backdrop-x, 0) * var(--depth))
			calc(var(--backdrop-y, 0) * var(--depth) * 0.45);
		z-index: 2;
		transform: translate(-50%, -50%) rotateY(calc(var(--turn) + var(--yaw, 0deg)))
			rotateX(var(--pitch, 0deg)) rotateZ(var(--tilt));
	}
	.page-sections {
		--depth: min(0.62vw, 12px);
		--turn: -12deg;
		--tilt: 2.5deg;
		left: 60%;
		top: 52%;
		width: min(21vw, 48cqh);
		z-index: 3;
	}
	.spatial-elements {
		--depth: min(0.43vw, 9px);
		--turn: -16deg;
		--tilt: -4deg;
		left: 82.5%;
		top: 32.5%;
		width: min(27vw, 55cqh);
	}
	.b-different-games {
		--depth: min(0.52vw, 10px);
		--turn: -12deg;
		--tilt: 2.5deg;
		left: 82.5%;
		top: 70%;
		width: min(24.5vw, 49cqh);
	}
	:global(html[data-spatial-portal]) .project.spatial-elements {
		z-index: 5;
	}
	.project:is(:hover, :focus-within) {
		z-index: 4;
	}
	.face {
		position: relative;
		display: block;
		width: 100%;
		height: 100%;
		border-radius: 4cqw;
		transform-origin: 50% 70%;
		text-decoration: none;
	}
	.framed,
	.panel {
		display: grid;
		--caption: clamp(9px, 5.2cqw, 26px);
		grid-template-rows: max(10cqw, 17px) 1fr;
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
			calc(var(--backdrop-x, 0) * -1.2cqw) calc(3cqw - var(--backdrop-y, 0) * 0.7cqw) 6cqw -1cqw
				#0d243678,
			0 1cqw 2cqw #00172844,
			inset 0 1px #fff3;
		position: relative;
		transform-origin: 50% 70%;
	}
	.framed::after,
	.panel::after {
		content: '';
		position: absolute;
		inset: 0;
		pointer-events: none;
		background: linear-gradient(113deg, transparent 10%, #ffffff12 48%, transparent 62%) 0 0 / 220%
			100%;
		background-position-x: calc(50% + var(--backdrop-x, 0) * 44%);
	}
	@media (prefers-reduced-motion: reduce) {
		.project {
			translate: none;
		}
	}
	@media (hover: hover) and (prefers-reduced-motion: no-preference) {
		:global(html:not([data-spatial-portal])) a:is(:hover, :focus-visible) {
			transform: translateY(-1.6cqw) scale(1.035);
		}
	}
	@media (prefers-reduced-motion: no-preference) {
		:global(html:not([data-spatial-portal])) a {
			transition: transform 150ms ease-out;
		}
	}
	.page-sections .face {
		--window-icon: #00836a;
		background: #faf9f5;
		border-color: #fff;
		color: #112527;
	}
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
		overflow: hidden;
		background: radial-gradient(at 48% 42%, #4a6568, #14292f);
	}
	.work-plane {
		position: absolute;
		width: 123%;
		left: -16%;
		top: -3%;
		aspect-ratio: 8/5;
		pointer-events: none;
		clip-path: inset(16% 0 0);
	}

	.inspector {
		position: absolute;
		right: 1%;
		top: 19%;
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
		.face {
			--caption: clamp(9px, 2.25vw, 13px);
		}
	}
</style>
