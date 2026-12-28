import type { Locale } from '#lib/i18n/locale.js';
import type {
	RichTextContentData,
	PageData,
	SectionData,
	VideoChaptersSectionData
} from '@page-sections/core';
export type VideoChaptersData = VideoChaptersSectionData;
// Page Sections headings only accept plain strings. Keep linked lead
// paragraphs as its structured inline runs so the API can localise each href.
export type ContentSection = SectionData & { lead?: RichTextContentData };
export type BlogLink = { title: string; introduction: string; href: string; image?: string };
/** Public Page Sections models with the site's routing and SEO metadata. */
export type ContentPage = Omit<PageData, 'sections'> & {
	latestPosts?: BlogLink[];
	sections: ContentSection[];
	id: string;
	icon: string;
	locale: Locale;
	slug: string;
	slugs: Record<Locale, string>;
	description: string;
};
