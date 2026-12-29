<script lang="ts">
	import { onMount, type Snippet } from 'svelte';
	import type { Messages } from '#lib/i18n/messages.js';
	import {
		PageSectionsProvider,
		PageShell,
		type PageSectionsMessages
	} from '@page-sections/svelte';
	import { themePreference, type ThemePreference } from '#lib/theme.js';
	let {
		children,
		messages,
		locale
	}: { children: Snippet; messages: Messages; locale: 'de' | 'en' } = $props();
	const labels = $derived(messages.components);
	const translations = $derived<PageSectionsMessages>({
		navigation: {
			main: messages.navigation.main,
			home: messages.navigation.home,
			menu: messages.navigation.mobile,
			settings: messages.settings.title,
			breadcrumb: labels.breadcrumb,
			mobilePages: labels.mobilePages,
			showPagesIn: labels.showPagesIn,
			...(locale === 'de' ? { contents: 'Inhalt', pages: 'Seiten' } : {})
		},
		popup: { close: labels.closePopup },
		timeline: {
			tags: labels.tags,
			...(locale === 'de'
				? {
						close: 'Details schließen',
						categories: 'Kategorien',
						events: 'Ereignisse',
						zoom: 'Zoom',
						present: 'Heute',
						empty: 'Keine Einträge'
					}
				: {})
		},
		...(locale === 'de'
			? {
					dialog: { close: 'Schließen' },
					carousel: { previous: 'Zurück', next: 'Weiter' },
					media: { missing: 'Medium nicht verfügbar' },
					code: {
						label: 'Quelltext',
						copy: 'Kopieren',
						copied: 'Kopiert',
						error: 'Kopieren fehlgeschlagen'
					},
					footer: { social: 'Soziale Medien', menu: 'Fußnavigation', links: 'Links' }
				}
			: {})
	});
	// Subscribe only in the browser: the existing store owns system/session preferences.
	// Undefined on the server lets package images use prefers-color-scheme without JS.
	let mode = $state<ThemePreference>();
	onMount(() =>
		themePreference.subscribe((value) => {
			mode = value;
		})
	);
</script>

<div class="site-page-sections">
	<PageSectionsProvider messages={translations}>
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
	</PageSectionsProvider>
</div>
