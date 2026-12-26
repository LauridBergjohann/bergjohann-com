import { error } from '@sveltejs/kit';
import type { PageLoad } from './$types';
import type { ContentPage } from '#lib/api/content.js';
import { deskScene } from '#lib/home.js';
import { pathFor } from '#lib/i18n/locale.js';
export const load: PageLoad = async ({ parent, fetch }) => {
	const { locale, messages } = await parent();
	const response = await fetch('/api/pages?lang=' + locale);
	if (!response.ok) error(502, messages.error.failed);
	const content: ContentPage = await response.json();
	return {
		content,
		scene: deskScene(locale, content.sections[0].headline ?? content.title),
		slugs: content.slugs,
		title: content.title,
		description: content.description,
		canonical: pathFor(locale)
	};
};
