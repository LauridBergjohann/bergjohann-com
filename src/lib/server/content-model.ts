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
			? { [Key in keyof T]: Translatable<T[Key]> }
			: T;

/** One self-contained document per page, independent of its storage backend. */
export type PageDocument = Translatable<
	Omit<
		ContentPage,
		'locale' | 'slug' | 'slugs' | 'icon' | 'article' | 'latestPosts' | 'magazine' | 'relatedPosts'
	>
> & {
	icon: string;
	slugs: Record<Locale, string>;
};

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
