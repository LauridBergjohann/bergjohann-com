import type { Locale } from '#lib/i18n/locale.js';
import type {
	ContentAction,
	PageData,
	SectionData,
	SectionDefinition,
	VideoSource
} from '@page-sections/core';

export interface VideoChaptersData extends SectionDefinition {
	type: 'videoChapters';
	video: VideoSource;
	chapters: { label: string; start: number }[];
	actions?: ContentAction[];
}

declare module '@page-sections/core' {
	interface SectionTypeMap {
		videoChapters: VideoChaptersData;
	}
}

export type ContentSection = SectionData;
/** Public Page Sections models with the site's routing and SEO metadata. */
export type ContentPage = PageData & {
	id: string;
	icon: string;
	locale: Locale;
	slug: string;
	slugs: Record<Locale, string>;
	description: string;
};
