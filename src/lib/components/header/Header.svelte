<script lang="ts">
	import { fromAction } from 'svelte/attachments';
	import { Header as PageHeader, Popup, tooltip } from '@page-sections/svelte';
	import { resolveNavigation } from '@page-sections/core';
	import { afterNavigate } from '$app/navigation';
	import { tick } from 'svelte';
	import type { NavigationEntry } from '#lib/api/navigation-api.js';
	import type { Locale } from '#lib/i18n/locale.js';
	import type { Messages } from '#lib/i18n/messages.js';
	import Icon from '#lib/components/ui/Icon.svelte';
	import Searchbox from './Searchbox.svelte';
	import Logo from './Logo.svelte';
	import NavigationIcon from './NavigationIcon.svelte';
	import ThemeSwitch from '../ui/ThemeSwitch.svelte';
	import LanguageSwitch from '../ui/LanguageSwitch.svelte';
	const {
		currentPath,
		navigation,
		locale,
		messages,
		slugs
	}: {
		currentPath: string;
		navigation: NavigationEntry[];
		locale: Locale;
		messages: Messages;
		slugs: Record<Locale, string>;
	} = $props();
	const menuItems = $derived(
		resolveNavigation(navigation, {
			pathname: currentPath.replace(/^(\/(?:de|en)\/blog)\/[^/]+$/, '$1')
		}).items
	);
	let navTick = $state(0);
	let searchPanel = $state<HTMLDivElement>();
	let searchButton = $state<HTMLElement>();
	let searchOpen = $state(false);
	function closePanels() {
		searchOpen = false;
	}
	afterNavigate(() => {
		closePanels();
		navTick += 1;
	});
	async function openSearch() {
		searchOpen = !searchOpen;
		if (searchOpen) {
			await tick();
			searchPanel?.querySelector('input')?.focus();
		}
	}
	function onKeydown(event: KeyboardEvent) {
		if (
			(event.ctrlKey || event.metaKey) &&
			event.key.toLowerCase() === 'k' &&
			searchButton?.getClientRects().length
		) {
			event.preventDefault();
			if (!searchOpen) void openSearch();
		}
	}
	function onClick(event: MouseEvent) {
		if (event.target instanceof Element && event.target.closest('.ps-navigation summary')) {
			searchOpen = false;
		}
	}
	function onResize() {
		if (window.innerWidth >= 1024) searchOpen = false;
	}
</script>

<svelte:window onkeydown={onKeydown} onclick={onClick} onresize={onResize} />
<div class="site-header">
	<PageHeader
		items={menuItems}
		closeKey={currentPath}
		scrollBehavior="fixed"
		label={messages.navigation.main}
		menuLabel={messages.navigation.open}
		settingsLabel={messages.settings.title}
	>
		{#snippet brand()}<Logo {messages} />{/snippet}
		{#snippet itemIcon(item)}<NavigationIcon name={item.icon} />{/snippet}
		{#snippet menuIcon()}<Icon id="menu" size={24} />{/snippet}
		{#snippet tools()}
			<div class="desktop-search">
				<Searchbox variant="desktop" closeTick={navTick} {locale} {messages} />
			</div>
			<details
				class="mobile-search"
				bind:open={searchOpen}
				ontoggle={async () => {
					if (searchOpen) {
						await tick();
						searchPanel?.querySelector('input')?.focus();
					}
				}}
			>
				<summary
					bind:this={searchButton}
					aria-label={messages.search.label}
					aria-controls="mobile-search"
					{@attach fromAction(tooltip, () => messages.search.label)}
				>
					<Icon id="search" size={18} />
				</summary>
				<Popup
					id="mobile-search"
					class="site-search-popup"
					disclosure
					anchor={searchButton}
					bind:element={searchPanel}
					onclose={() => (searchOpen = false)}
					style="width: min(32rem, calc(100vw - 24px)); overflow: visible"
				>
					<Searchbox variant="mobile" closeTick={navTick} {locale} {messages} />
				</Popup>
			</details>
		{/snippet}
		{#snippet left()}
			<div data-header-language>
				<p class="preference-heading">{messages.settings.language}</p>
				<LanguageSwitch labelled="responsive" {locale} {messages} {slugs} />
			</div>
		{/snippet}
		{#snippet right()}
			<div data-header-appearance>
				<p class="preference-heading">{messages.settings.appearance}</p>
				<ThemeSwitch labelled="responsive" {messages} />
			</div>
		{/snippet}
		{#snippet settingsIcon()}<Icon id="settings" size={18} />{/snippet}
	</PageHeader>
</div>

<style>
	/* Let the package's desktop sticky header use the full page as its containing block. */
	.site-header {
		display: contents;
	}
	.mobile-search {
		line-height: 1;
	}
	.mobile-search summary {
		display: grid;
		place-items: center;
		width: 40px;
		height: 40px;
		border-radius: var(--ps-radius);
		cursor: pointer;
		list-style: none;
		transition: background-color 300ms;
	}
	.mobile-search summary::-webkit-details-marker {
		display: none;
	}
	.mobile-search summary:hover,
	.mobile-search[open] summary {
		background: var(--ps-selection);
	}
	.mobile-search summary:focus-visible {
		outline: 2px solid var(--ps-accent);
	}
	@media (prefers-reduced-motion: reduce) {
		.mobile-search summary {
			transition: none;
		}
	}

	.desktop-search {
		display: none;
		width: clamp(14rem, 22vw, 22rem);
	}
	@media (min-width: 1024px) {
		.desktop-search {
			display: block;
		}
		.mobile-search {
			display: none;
		}
	}
</style>
