<script lang="ts">
	import { MediaTextSection } from '@page-sections/svelte';
	import { safeHref } from '@page-sections/core';
	import Play from '@lucide/svelte/icons/play';
	import type { VideoChaptersData } from '#lib/api/content.js';

	let { section }: { section: VideoChaptersData } = $props();
	let player = $state<HTMLVideoElement>();
	let position = $state(-1);
	const video = $derived(section.video);

	function jump(event: MouseEvent, start: number) {
		if (
			event.button ||
			event.ctrlKey ||
			event.metaKey ||
			event.shiftKey ||
			event.altKey ||
			!player ||
			player.error
		)
			return;
		event.preventDefault();
		player.scrollIntoView({ block: 'nearest', behavior: 'instant' });
		player.currentTime = start;
		// Native controls remain available if playback is interrupted or blocked.
		void player.play().catch(() => {});
	}
</script>

<MediaTextSection section={{ ...section, mediaWidth: 60 }}>
	{#snippet media()}
		{#key video.src}
			<video
				bind:this={player}
				src={safeHref(video.src)}
				poster={video.poster}
				width={video.width}
				height={video.height}
				aria-label={video.label ?? section.title}
				controls
				muted
				playsinline
				preload="none"
				ontimeupdate={(event) => (position = event.currentTarget.currentTime)}
			></video>
		{/key}
	{/snippet}
	<ol aria-label={section.title}>
		{#each section.chapters as chapter, i (chapter.start)}
			<li>
				<a
					rel="external"
					href={safeHref(video.src + '#t=' + chapter.start)}
					onclick={(event) => jump(event, chapter.start)}
					aria-current={position >= chapter.start &&
					position < (section.chapters[i + 1]?.start ?? Infinity)
						? 'time'
						: undefined}
				>
					<Play size={15} aria-hidden="true" />
					<span>
						{Math.floor(chapter.start / 60)}:{String(chapter.start % 60).padStart(2, '0')}
					</span>
					{chapter.label}
				</a>
			</li>
		{/each}
	</ol>
</MediaTextSection>

<style>
	video {
		scroll-margin-block-start: calc(var(--ps-nav-height, 66px) + 1rem);
		width: 100%;
		height: auto;
		border-radius: var(--ps-radius);
	}
	ol {
		list-style: none;
		padding: 0;
		margin: 0;
	}
	li + li {
		border-top: 1px solid var(--ps-border);
	}
	a {
		display: flex;
		align-items: center;
		gap: 0.75rem;
		min-height: 44px;
		padding: 0.5rem;
		color: var(--ps-ink);
		font-weight: 500;
	}
	span {
		color: var(--ps-accent);
		font-variant-numeric: tabular-nums;
	}
	a:hover,
	a:focus-visible,
	a[aria-current] {
		background: var(--ps-selection);
		color: var(--ps-accent);
	}
</style>
