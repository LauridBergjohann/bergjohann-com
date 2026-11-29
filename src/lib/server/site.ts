import { getPages } from './content';
import { mainNav } from './data/navigation';
import type { NavigationItem } from './navigation';
import type { NavigationEntry } from '#lib/api/navigation-api.js';
import { getMessages } from './data/ui';
import { pathFor, type Locale } from '#lib/i18n/locale.js';
import type { SiteDto } from '#lib/api/site.js';
export function getSite(locale: Locale): SiteDto {
	const pages = getPages(locale);
	function entries(items: NavigationItem[]): NavigationEntry[] {
		return items.flatMap((item) => {
			if (item.type !== 'page') return [];
			const page = pages.find((page) => page.id === item.pageId);
			return page
				? [
						{
							id: page.id,
							label: page.title,
							icon: page.icon,
							href: pathFor(locale, page.slug),
							...(item.children ? { children: entries(item.children) } : {})
						}
					]
				: [];
		});
	}
	return { locale, messages: getMessages(locale), navigation: entries(mainNav) };
}
