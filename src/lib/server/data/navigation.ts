import type { NavigationItem } from '#lib/server/navigation.js';
export const mainNav: NavigationItem[] = [
	{ type: 'page', pageId: 'blog' },
	{
		type: 'page',
		pageId: 'projects',
		children: [
			{ type: 'page', pageId: 'page-sections' },
			{ type: 'page', pageId: 'spatial-elements' },
			{ type: 'page', pageId: 'b-different-games' }
		]
	},
	{
		type: 'page',
		pageId: 'model-making',
		children: [
			{ type: 'page', pageId: 'brick-design' },
			{ type: 'page', pageId: 'vehicles' },
			{ type: 'page', pageId: 'ships' },
			{ type: 'page', pageId: 'model-world' }
		]
	},
	{
		type: 'page',
		pageId: 'workbench',
		children: [{ type: 'page', pageId: 'vw-t3-california' }]
	},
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
