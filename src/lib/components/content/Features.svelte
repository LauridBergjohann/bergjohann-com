<script lang="ts">
	import { FeatureSection, Image } from '@page-sections/svelte';
	import type { FeatureSectionData, ImageData } from '@page-sections/core';
	let { section }: { section: FeatureSectionData } = $props();
	const brands: Record<string, ImageData> = Object.fromEntries(
		['page-sections', 'spatial-elements', 'svelte', 'threejs', 'codex', 'vercel', 'github'].map(
			(name) => [
				`brand:${name}`,
				{
					src: `/images/technology/${name}.svg`,
					srcDark: ['threejs', 'codex', 'vercel', 'github'].includes(name)
						? `/images/technology/${name}-dark.svg`
						: undefined,
					alt: '',
					width: 128,
					height: 128
				}
			]
		)
	);
</script>

{#if section.list.every((item) => brands[item.icon])}
	<FeatureSection
		{section}
		list={section.list}
		featureSize={section.featureSize}
		iconTone={section.iconTone}
	>
		{#snippet icon(item)}
			<span class="brand-icon"><Image image={brands[item.icon]} /></span>
		{/snippet}
	</FeatureSection>
{:else}
	<FeatureSection
		{section}
		list={section.list}
		featureSize={section.featureSize}
		iconTone={section.iconTone}
	/>
{/if}

<style>
	.brand-icon {
		display: block;
		width: 50%;
		height: 50%;
	}
	.brand-icon :global(picture),
	.brand-icon :global(img) {
		width: 100%;
		height: 100%;
		object-fit: contain;
		border-radius: 0;
	}
</style>
