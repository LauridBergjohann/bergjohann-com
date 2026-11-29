<script lang="ts">
	import { PrimaryButton, SecondaryButton } from '@page-sections/svelte';
	let {
		primary = false,
		label,
		onclick
	}: { primary?: boolean; label: string; onclick?: () => void } = $props();
</script>

{#if primary}<PrimaryButton {onclick}>{label}</PrimaryButton>
{:else}<SecondaryButton {onclick}>{label}</SecondaryButton>{/if}
