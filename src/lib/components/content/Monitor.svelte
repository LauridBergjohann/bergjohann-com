<script lang="ts">
	import * as spatial from '@spatial-elements/sveltekit';
	import { resolve } from '$app/paths';
	import type { PathnameWithSearchOrHash } from '$app/types';
	import type { Component } from 'svelte';
	import { MediaQuery } from 'svelte/reactivity';
	import Editor from './Editor.svelte';
	import Mountains from './Mountains.svelte';
	import NotebookText from '@lucide/svelte/icons/notebook-text';
	import type { BlogLink } from '#lib/api/content.js';
	import { pathFor, type Locale } from '#lib/i18n/locale.js';

	let { locale, posts }: { locale: Locale; posts: BlogLink[] } = $props();
	const de = $derived(locale === 'de');
	const desktop = new MediaQuery('(orientation: landscape) and (min-width: 720px)');
	// Installed 1.1.0 does not render the hero's surfaces snippet.
	type Display = typeof spatial extends { SpatialSurface: infer T }
		? T
		: Component<Record<string, unknown>>;
	const Surface: Display | undefined = Reflect.get(spatial, 'SpatialSurface');
	// Decode the project previews on explicit intent. These are the same
	// URLs used by the windows and the first row of the project library.
	let previews: HTMLImageElement[] | undefined;
	function prepareSoftware() {
		if (
			previews ||
			document.hidden ||
			(navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData
		)
			return;
		previews = [
			'projects/page-sections',
			'projects/spatial-elements',
			'projects/b-different-games',
			'projects/reel-foundations',
			'projects/reel-detail-pages',
			'hobbies/sailing'
		].map((path) => {
			const image = new Image();
			image.src = '/images/' + path + '.webp';
			void image.decode().catch(() => {});
			return image;
		});
	}
	const screen = {
		placementId: 'office',
		target: { material: 'Dusk' },
		resolution: [540, 366],
		minWidth: 122,
		interactive: true
	} as const;
</script>

{#snippet controls()}
	<span class="lights" aria-hidden="true"><i></i><i></i><i></i></span>
{/snippet}

{#if Surface && desktop.current}
	<Mountains display />
	<Surface {...screen} id="desktop-software" region={[0.078, 0.21, 0.418, 0.66]}>
		<a
			class="window software"
			data-sveltekit-preload-data="hover"
			data-portal-trigger="alpine"
			onpointerenter={prepareSoftware}
			onfocus={prepareSoftware}
			href={resolve(pathFor(locale, 'software') as PathnameWithSearchOrHash)}
			aria-label="Software"
		>
			<Editor {locale} />
		</a>
	</Surface>
	<Surface {...screen} id="desktop-blog" region={[0.548, 0.4, 0.418, 0.53]} resolution={[540, 306]}>
		<div class="window blog">
			<a class="bar" href={resolve(pathFor(locale, 'blog') as PathnameWithSearchOrHash)}>
				{@render controls()}<NotebookText size={34} strokeWidth={2.4} />Blog
			</a>
			<div class="articles">
				{#each posts as post (post.href)}
					<a class="row" href={resolve(post.href as PathnameWithSearchOrHash)}>
						<span class="thumb">
							{#if post.image}
								<img
									src={post.image}
									alt=""
									onerror={(event) => event.currentTarget.setAttribute('hidden', '')}
								/>
							{/if}
							<NotebookText size={45} aria-hidden="true" />
						</span>
						<span class={['name', { long: post.title.length > 13 }]}>{post.title}</span>
					</a>
				{:else}
					<div class="empty">
						<img src="/images/heroes/blog-light.png" alt="" />
						{de ? 'Dieser Blog entsteht gerade.' : 'This blog is a work in progress.'}
					</div>
				{/each}
			</div>
		</div>
	</Surface>
{/if}

<style>
	.window {
		--accent: #006751;
		--hover: #d3efe5;
		display: flex;
		flex-direction: column;
		width: 100%;
		height: 100%;
		overflow: hidden;
		border: 2px solid #34252438;
		border-radius: 20px;
		background: #fffaf5f7;
		color: #14171b;
		box-shadow:
			0 10px 24px #25173560,
			0 2px 6px #241e3844;
		transition:
			transform 170ms ease,
			box-shadow 170ms ease;
	}
	a {
		color: inherit;
		cursor: pointer;
		text-decoration: none;
	}
	.software {
		display: block;
		overflow: visible;
		border: none;
		background: none;
	}
	.bar {
		height: 55px;
		display: flex;
		align-items: center;
		gap: 15px;
		padding-inline: 18px;
		font-size: 34px;
		font-weight: 720;
		letter-spacing: -0.02em;
		line-height: 1;
		background: #fff5;
		border-bottom: 2px solid #63515121;
	}
	.lights {
		display: flex;
		gap: 11px;
		margin-right: 19px;
	}
	.lights i {
		width: 18px;
		height: 18px;
		border-radius: 50%;
		background: #ff6059;
	}
	.lights i:nth-child(2) {
		background: #ffbf30;
	}
	.lights i:last-child {
		background: #34c749;
	}
	.articles {
		display: grid;
		grid-auto-rows: minmax(0, 1fr);
		flex: 1;
		min-height: 0;
		padding: 3px 14px 8px;
	}
	.row,
	.empty {
		display: flex;
		align-items: center;
		gap: 22px;
		padding: 6px;
		font-size: 42px;
		line-height: 1.05;
		font-weight: 750;
		letter-spacing: -0.035em;
	}
	.row + .row {
		border-top: 2px solid #8883;
	}
	.thumb {
		display: grid;
		place-items: center;
		width: 32%;
		flex: none;
		height: 67px;
		overflow: hidden;
		border-radius: 12px;
		background: linear-gradient(140deg, #a9d8ed, #e1ece0);
		color: #165969;
	}
	.thumb > :global(*) {
		grid-area: 1 / 1;
	}
	.thumb img {
		z-index: 1;
		width: 100%;
		height: 67px;
		object-fit: cover;
		background: inherit;
		transition: transform 170ms ease;
	}
	.name {
		display: -webkit-box;
		-webkit-box-orient: vertical;
		-webkit-line-clamp: 2;
		line-clamp: 2;
		overflow: hidden;
		overflow-wrap: anywhere;
	}
	.long {
		font-size: 32px;
	}
	.empty {
		flex-direction: column;
		justify-content: center;
		text-align: center;
		font-size: 34px;
	}
	.empty img {
		height: 135px;
	}
	:global(html[data-theme='dark']) .window {
		--hover: #234541;
		--accent: #82e1c4;
		background: #191f2bf7;
		border-color: #58647c;
		color: #d8e1ef;
		filter: brightness(0.82);
	}
	:global(html[data-theme='dark']) .software {
		background: none;
		filter: none;
	}
	:global(html[data-theme='dark']) .bar {
		background: #222b38;
	}
	:global(html[data-theme='dark']) .thumb img {
		filter: brightness(0.77);
	}
	a:focus-visible {
		outline: 7px solid #00caa4;
		outline-offset: -7px;
	}
	.blog a:focus-visible {
		background: var(--hover);
	}
	@media (hover: hover) {
		.window:hover {
			transform: scale(1.025);
			box-shadow:
				0 13px 30px #20142c88,
				0 3px 8px #18122666;
		}
		.blog a:hover {
			background: var(--hover);
			color: var(--accent);
		}
		.row:hover img {
			transform: scale(1.07);
		}
	}
	@container (max-width: 1280px) {
		.bar {
			font-size: 42px;
			height: 66px;
		}
		.row {
			font-size: 45px;
			gap: 13px;
		}
		.blog .bar {
			height: 58px;
		}
		.thumb {
			width: 28%;
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.window,
		.thumb img {
			transition: none;
		}
		.window:hover,
		.row:hover img {
			transform: none;
		}
	}
</style>
