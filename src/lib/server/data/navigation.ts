import type { NavigationItem } from '#lib/server/navigation.js';
export const mainNav: NavigationItem[] = [
	{ type: 'page', pageId: 'blog' },
	{
		type: 'page',
		pageId: 'projects',
		children: [
			{ type: 'page', pageId: 'page-sections' },
			{ type: 'page', pageId: 'spatial-elements' }
		]
	},
	{ type: 'page', pageId: 'workbench' },
	{
		type: 'page',
		pageId: 'about',
		children: [
			{ type: 'page', pageId: 'career' },
			{ type: 'page', pageId: 'publications' },
			{ type: 'page', pageId: 'hobbies' }
		]
	}
];
