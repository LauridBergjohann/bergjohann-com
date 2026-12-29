import type { ContentPage } from '#lib/api/content.js';
import type { Locale } from '#lib/i18n/locale.js';

/** Text may be shared or translated; structural enum values stay untranslated. */
type Translatable<T> = T extends string
	? string extends T
		? T | Record<Locale, string>
		: T
	: T extends (infer Item)[]
		? Translatable<Item>[]
		: T extends object
			? { [Key in keyof T]: Translatable<T[Key]> | (Key extends 'href' ? PageReference : never) }
			: T;

/** One self-contained document per page, independent of its storage backend. */
export type PageDocument = Translatable<
	Omit<
		ContentPage,
		| 'id'
		| 'locale'
		| 'slug'
		| 'slugs'
		| 'icon'
		| 'article'
		| 'latestPosts'
		| 'magazine'
		| 'relatedPosts'
	>
> & {
	id: string;
	icon: string;
	slugs: Record<Locale, string>;
};

/** An internal editorial link. Query strings retain repeated keys in their original order. */
export interface PageReference {
	pageId: string;
	sectionId?: string;
	query?: string;
}

export interface ContentSource {
	readonly pages: readonly PageDocument[];
	readonly posts: readonly Post[];
	readonly tags: Readonly<Record<string, Translation>>;
}

type Translation = Record<Locale, string>;
export interface Post {
	id: string;
	status: 'draft' | 'published';
	publishedAt: string;
	updatedAt?: string;
	slugs: Translation;
	title: Translation;
	description: Translation;
	tags: string[];
	projectIds?: string[];
	teaserFrom?: string;
	image: {
		src: string | Translation;
		srcDark?: string;
		width: number;
		height: number;
		alt: Translation;
		objectFit?: 'cover' | 'contain';
	};
	sections: PageDocument['sections'];
}
