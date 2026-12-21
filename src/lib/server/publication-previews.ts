import type { SectionMedia } from '@page-sections/core';
import type { ContentPage } from '#lib/api/content.js';
import { pathFor } from '#lib/i18n/locale.js';

/** The existing timeline action identifies both the localized page and the publication. */
export function indexPublicationPreviews(page: ContentPage) {
	const previews = new Map<string, SectionMedia>();
	const path = pathFor(page.locale, page.slug);
	for (const section of page.sections) {
		if (section.type !== 'mediaText' || section.media.kind !== 'document') continue;
		const href = `${path}/#${section.id}`;
		const label =
			page.locale === 'de'
				? `Zur Veröffentlichung „${section.title}“`
				: `View publication “${section.title}”`;
		previews.set(href, {
			kind: 'document',
			document: {
				pages: section.media.document.pages,
				label,
				href,
				variant: 'compact',
				mode: 'enter'
			}
		});
	}
	return previews;
}
