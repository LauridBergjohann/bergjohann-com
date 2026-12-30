<script lang="ts">
	import { Image } from '@page-sections/svelte';
	import type { BlogPreview } from '#lib/api/content.js';
	let {
		post,
		card = false,
		eager = false
	}: { post: BlogPreview; card?: boolean; eager?: boolean } = $props();
</script>

<div
	data-spatial-transition-key={card ? undefined : post.id + '-image'}
	class={[
		'art',
		{
			card,
			illustration: post.image.objectFit === 'contain'
		}
	]}
>
	<Image image={post.image} {eager} />
</div>

<style>
	.art :global(picture) {
		height: 100%;
	}
	.art {
		position: relative;
		overflow: hidden;
		border-radius: var(--ps-radius, 1rem);
		aspect-ratio: 16/9;
	}
	.art.card {
		width: 100%;
		height: 100%;
		aspect-ratio: auto;
		border-radius: 0;
	}
	.art.illustration {
		background: color-mix(in srgb, var(--ps-accent) 13%, var(--ps-section-standard));
	}
	.art :global(img) {
		width: 100%;
		height: 100%;
		object-fit: cover;
	}
	.art.illustration :global(img) {
		object-fit: contain !important;
		padding: 4%;
	}
</style>
