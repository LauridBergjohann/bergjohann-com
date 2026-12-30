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
	import { cubProjection, preview } from '#lib/cubPose.js';
	import CarbonCub from './CarbonCub.svelte';
	import GamePreview from './GamePreview.svelte';

	let { projects, locale }: { projects: CardItem[]; locale: Locale } = $props();
	let geometry = $state.raw(cubProjection(preview));
	const de = $derived(locale === 'de');
	const windows = [
		{
			id: 'page-sections',
			pose: '-0.045 -8 2 2',
			icon: Layers,
			resolution: [400, 480],
			reveal: '0.60 0.84'
		},
		{
			id: 'spatial-elements',
			pose: '-0.065 -14 -4 2',
			icon: Box,
			resolution: [400, 250],
			reveal: '0.79 1'
		},
		{
			id: 'b-different-games',
			pose: '-0.028 -10 4 -2',
			icon: Gamepad,
			resolution: [400, 250],
			reveal: '0.69 0.93'
		}
	] as const;
	const cards = $derived(
		windows.map((window) => ({
			...window,
			project: projects.find((item) => item.id === window.id)
		}))
	);
</script>

{#each cards as { id, icon: Icon, resolution, project, reveal, pose } (id)}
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
						<path d={geometry.grid} stroke="#b5dae745" stroke-width=".75" />
						{#each geometry.axes as path, i (i)}
							<path d={path} stroke={['#ff675b', '#79ed57', '#00c1ff'][i]} stroke-width="1.6" />
						{/each}
					</svg>
					<span class="inspector">
						<b>Transform</b><span>X</span><span>Y</span><span>Z</span>
					</span>
					<svg aria-hidden="true" class="receiver" viewBox="0 0 400 250">
						<path d={geometry.shadow} fill="#07121a" />
					</svg>
				</span>
			{:else}
				<GamePreview />
			{/if}
		{/snippet}
		<div
			class={['project', id]}
			data-spatial-plane={pose}
			data-spatial-eye={id === 'spatial-elements' ? '' : undefined}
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
						<CarbonCub update={(value) => (geometry = value)} />
						<svg class="hit" aria-hidden="true" viewBox="0 0 400 250">
							<path d={geometry.hit} fill="transparent" stroke="transparent" stroke-width="3" />
						</svg>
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
	}
	.page-sections {
		left: calc(62% - 0.052 * var(--cluster));
		top: 57.5%;
		width: min(21vw, 46cqh);
		transform: translate(-50%, -50%) rotateY(-8deg) rotateZ(-2deg);
		z-index: 4;
	}
	.spatial-elements {
		left: calc(62% + 0.214 * var(--cluster));
		top: 33%;
		width: min(24.4vw, 53cqh);
		transform: translate(-50%, -50%) rotateY(-14deg) rotateZ(-2deg);
		z-index: 3;
	}
	.b-different-games {
		left: calc(62% + 0.195 * var(--cluster));
		top: 71%;
		width: min(24vw, 48cqh);
		transform: translate(-50%, -50%) rotateY(-10deg) rotateZ(2deg);
		z-index: 2;
	}
	:global(html[data-spatial-portal]) .project.spatial-elements {
		z-index: 5;
	}
	.face {
		position: relative;
		display: block;
		width: 100%;
		height: 100%;
		border-radius: 4cqw;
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
		--edge: calc(var(--plane-side-x, 0) * 2.4cqw) calc(var(--plane-side-y, 0) * 2.4cqw + 0.42cqw) 0
			#49595e;
		box-shadow:
			var(--edge),
			0 2cqw 4cqw -0.8cqw #0d24365c,
			inset 0 1px #fff3;
		position: relative;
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
	.work-plane,
	.hit,
	.receiver {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		pointer-events: none;
	}
	.work-plane {
		clip-path: inset(16% 0 0);
	}
	.receiver {
		filter: blur(1.35cqw);
		opacity: 0.6;
	}
	.hit {
		overflow: visible;
	}
	:global(.aircraft.live) + .hit path {
		pointer-events: painted;
	}
	:global(html[data-spatial-portal]) .hit path {
		pointer-events: none;
	}
	:global(html:not([data-spatial-portal])) .spatial-elements a:is(:hover, :focus-visible) {
		filter: drop-shadow(1.5px 0 0 var(--spatial-surface-ink, #7db7ff))
			drop-shadow(-1.5px 0 0 var(--spatial-surface-ink, #7db7ff))
			drop-shadow(0 1.5px 0 var(--spatial-surface-ink, #7db7ff))
			drop-shadow(0 -1.5px 0 var(--spatial-surface-ink, #7db7ff));
	}
	.spatial-elements .panel {
		box-shadow:
			var(--edge),
			inset 0 1px #fff3;
	}
	.spatial-elements {
		filter: drop-shadow(0 7px 10px #0f233642);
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
			--size: min(38 * var(--unit), 216px);
			width: var(--size);
			left: 74%;
		}
		.page-sections {
			--size: min(32 * var(--unit), 165px);
			top: calc(100% - min(61 * var(--unit), 20rem) - 0.6 * var(--size));
			left: 76%;
			transform: translate(-50%, -50%) rotate(-3deg);
		}
		.spatial-elements {
			top: calc(100% - min(32 * var(--unit), 10.5rem) - 0.3125 * var(--size));
			transform: translate(-50%, -50%) rotate(-2deg);
		}
		.b-different-games {
			top: calc(100% - min(5 * var(--unit), 1.5rem) - 0.3125 * var(--size));
			transform: translate(-50%, -50%) rotate(2deg);
		}
		.face {
			--caption: clamp(9px, 2.25vw, 13px);
		}
	}
	@media (orientation: portrait) and (min-width: 760px) {
		.page-sections {
			--size: min(23vw, 38 * var(--unit));
			left: 49%;
			top: calc(100% - 65 * var(--unit));
		}
		.spatial-elements,
		.b-different-games {
			--size: min(26vw, 48 * var(--unit));
			left: 79%;
		}
		.spatial-elements {
			top: calc(100% - 83 * var(--unit));
		}
		.b-different-games {
			top: calc(100% - 43 * var(--unit));
		}
	}
</style>
