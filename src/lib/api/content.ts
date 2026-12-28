import type { Locale } from '#lib/i18n/locale.js';
import type {
	RichTextContentData,
	ImageData,
	PageData,
	SectionData,
	VideoChaptersSectionData
} from '@page-sections/core';
export type VideoChaptersData = VideoChaptersSectionData;
// Page Sections headings only accept plain strings. Keep linked lead
// paragraphs as its structured inline runs so the API can localise each href.
export type ContentSection = SectionData & { lead?: RichTextContentData };
export type BlogLink = { title: string; introduction: string; href: string; image?: string };
export type BlogTag = { id: string; label: string };
export interface BlogPreview {
	id: string;
	title: string;
	href: string;
	description: string;
	image: ImageData & { width: number; height: number };
	publishedAt: string;
	updatedAt?: string;
	tags: BlogTag[];
	minutes: number;
}
export interface BlogArticle extends BlogPreview {
	projects: { href: string; title: string }[];
	preview?: boolean;
}
export const blogOrigin = 'https://bergjohann.com';
export const blogAuthor = 'Laurid Bergjohann';
/** Public Page Sections models with the site's routing and SEO metadata. */
export type ContentPage = Omit<PageData, 'sections'> & {
	latestPosts?: BlogLink[];
	magazine?: { posts: BlogPreview[]; tags: BlogTag[] };
	article?: BlogArticle;
	relatedPosts?: BlogPreview[];
	sections: ContentSection[];
	id: string;
	icon: string;
	locale: Locale;
	slug: string;
	slugs: Record<Locale, string>;
	description: string;
};
