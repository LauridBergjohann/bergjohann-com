<script lang="ts">
	import { resolve } from '$app/paths';
	import type { PathnameWithSearchOrHash } from '$app/types';
	import { page } from '$app/state';
	const de = $derived(page.data.locale === 'de');
	import {
		SpatialElementSummaryContent,
		type SpatialSummaryContext
	} from '@spatial-elements/sveltekit';
	import { PrimaryButton, Dialog } from '@page-sections/svelte';
	import ToyBrick from '@lucide/svelte/icons/toy-brick';
	import { goto } from '$app/navigation';
	import { getContext } from 'svelte';
	import { STAGE_CONTEXT_KEY, type StageContext } from '@spatial-elements/core/stage/panelContext';
	let context: SpatialSummaryContext = $props();
	let open = $state(false);
	const stage = getContext<StageContext | undefined>(STAGE_CONTEXT_KEY);
	function visit(id: string) {
		if (context.mode === 'detail' && stage?.navigateToSection?.(id)) return;
		const path =
			context.mode === 'detail'
				? ''
				: (context.detailHref?.split('#')[0] ??
					(de ? '/de/modellbau/brick-design/' : '/en/model-making/brick-design/') +
						context.spatialElement.id);
		void goto(resolve(((path || page.url.pathname) + '#' + id) as PathnameWithSearchOrHash));
	}
</script>

<SpatialElementSummaryContent {...context}>
	{#snippet beforeAction()}
		<PrimaryButton onclick={() => (open = true)} data-catalog-secondary>
			<ToyBrick size={21} aria-hidden="true" />
			{de ? 'Jetzt bauen' : 'Build now'}
		</PrimaryButton>
		<Dialog
			bind:open
			title={de
				? context.spatialElement.title + ' bauen'
				: `Build the ${context.spatialElement.title}`}
			message={de
				? 'Schau in der Teileliste nach, welche Steine du brauchst. Fehlende Teile findest du auf BrickLink.com. Folge der Anleitung hier in 3D oder lade sie als PDF herunter.'
				: 'Check the parts list to see what you need. You can buy missing pieces on BrickLink.com. When you’re ready, follow the building instructions here in 3D or download the PDF.'}
			actions={[
				{
					label: de ? 'Zur Bauanleitung' : 'Go to building instructions',
					variant: 'primary',
					onclick: () => visit('assembly-instructions')
				},
				{
					label: de ? 'Zur Teileliste' : 'Go to parts list',
					variant: 'secondary',
					onclick: () => visit('parts-list')
				}
			]}
		/>
	{/snippet}
</SpatialElementSummaryContent>
