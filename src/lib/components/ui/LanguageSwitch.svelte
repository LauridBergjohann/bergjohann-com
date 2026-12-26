<script lang="ts">
	import { fromAction } from 'svelte/attachments';
	import type { PathnameWithSearchOrHash } from '$app/types';
	import { SvelteURLSearchParams } from 'svelte/reactivity';
	import { page } from '$app/state';
	import { resolve } from '$app/paths';
	import { ButtonGroup } from '@page-sections/svelte';
	import { describeControls } from './describe-controls';
	import { languageStorageKey, pathFor, type Locale } from '#lib/i18n/locale.js';
	import type { Messages } from '#lib/i18n/messages.js';
	let {
		locale,
		messages,
		slugs,
		labelled = false
	}: {
		locale: Locale;
		messages: Messages;
		slugs: Record<Locale, string>;
		labelled?: boolean | 'responsive';
	} = $props();
	const languages = ['en', 'de'] as const;
	const suffix = $derived.by(() => {
		const query = new SvelteURLSearchParams(page.url.search);
		query.delete('__language');
		return (query.size ? '?' + query.toString() : '') + page.url.hash;
	});
	const options = $derived(
		languages.map((language) => ({
			id: language,
			label: messages.settings.names[language],
			selected: locale === language,
			href: resolve((pathFor(language, slugs[language]) + suffix) as PathnameWithSearchOrHash)
		}))
	);
	const descriptions = $derived(
		languages.map((language) => ({
			language,
			text:
				language === locale
					? language === 'en'
						? messages.settings.englishSelected
						: messages.settings.germanSelected
					: language === 'en'
						? messages.settings.english
						: messages.settings.german
		}))
	);
	function rememberLanguage(node: HTMLElement) {
		const remember = (event: MouseEvent) => {
			const link = event.target instanceof Element ? event.target.closest('a') : null;
			const language = link?.getAttribute('hreflang');
			if (language)
				try {
					localStorage.setItem(languageStorageKey, language);
				} catch {
					/* Links work without storage. */
				}
		};
		node.addEventListener('click', remember);
		return () => node.removeEventListener('click', remember);
	}
</script>

<div
	class={[
		'preference-options language-options',
		{ 'preference-responsive': labelled === 'responsive', 'preference-icon-only': !labelled }
	]}
	data-sveltekit-reload
	{@attach fromAction(describeControls, () => descriptions)}
	{@attach rememberLanguage}
>
	<ButtonGroup label={messages.settings.language} items={options}>
		{#snippet icon(item)}<span class="preference-compact">{item.id}</span>{/snippet}
	</ButtonGroup>
</div>
