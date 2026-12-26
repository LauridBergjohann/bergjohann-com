<script lang="ts">
	import { fromAction } from 'svelte/attachments';
	import { onMount } from 'svelte';
	import { ButtonGroup } from '@page-sections/svelte';
	import Icon from './Icon.svelte';
	import { describeControls } from './describe-controls';
	import { themePreference, changeTheme, type ThemePreference } from '#lib/theme.js';
	import type { Messages } from '#lib/i18n/messages.js';
	let { labelled = false, messages }: { labelled?: boolean | 'responsive'; messages: Messages } =
		$props();
	let preference = $state<ThemePreference | null>(null);
	let ready = $state(false);
	const options = $derived([
		{
			id: 'light',
			label: messages.theme.light,
			selected: preference === 'light',
			disabled: !ready
		},
		{ id: 'dark', label: messages.theme.dark, selected: preference === 'dark', disabled: !ready }
	]);
	const descriptions = $derived([
		{ text: preference === 'light' ? messages.theme.activeLight : messages.theme.useLight },
		{ text: preference === 'dark' ? messages.theme.activeDark : messages.theme.useDark }
	]);
	onMount(() => {
		const unsubscribe = themePreference.subscribe((value) => (preference = value));
		ready = true;
		return unsubscribe;
	});
</script>

<div
	class={[
		'preference-options',
		{ 'preference-responsive': labelled === 'responsive', 'preference-icon-only': !labelled }
	]}
	{@attach fromAction(describeControls, () => descriptions)}
>
	<ButtonGroup
		label={messages.settings.appearance}
		items={options}
		onselect={(item) => changeTheme(item.id as ThemePreference)}
	>
		{#snippet icon(item)}<Icon id={item.id === 'light' ? 'sun' : 'moon'} size={18} />{/snippet}
	</ButtonGroup>
</div>
