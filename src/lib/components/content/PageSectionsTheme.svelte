<script lang="ts">
	import { fromAction } from 'svelte/attachments';
	import { onMount, type Snippet } from 'svelte';
	import { localizePackage, type PackageMessages } from './package-messages';
	import { PageShell } from '@page-sections/svelte';
	import { themePreference, type ThemePreference } from '#lib/theme.js';
	let { children, messages }: { children: Snippet; messages: PackageMessages } = $props();
	// Subscribe only in the browser: the existing store owns system/session preferences.
	// Undefined on the server lets package images use prefers-color-scheme without JS.
	let mode = $state<ThemePreference>();
	onMount(() =>
		themePreference.subscribe((value) => {
			mode = value;
		})
	);
</script>

<div class="site-page-sections" {@attach fromAction(localizePackage, () => messages)}>
	<PageShell
		{mode}
		theme={{
			background: 'var(--page-background)',
			ink: 'var(--foreground)',
			body: 'var(--muted)',
			accent: 'var(--link)',
			onAccent: 'var(--on-primary)',
			standard: 'var(--section-background)',
			muted: 'var(--surface)',
			radius: '12px',
			fontFamily: 'var(--font-sans)',
			footerBackground: 'var(--footer-background)',
			footerInk: 'var(--footer-foreground)',
			footerRadius: 'var(--ps-radius)',
			footerShadow: 'var(--ps-surface-shadow)',
			footerBarBackground: 'var(--footer-bar-background)',
			footerBarInk: 'var(--footer-bar-foreground)'
		}}
	>
		{@render children()}
	</PageShell>
</div>
