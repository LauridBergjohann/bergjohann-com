import { expect, it } from 'vitest';
import { render } from 'vitest-browser-svelte';
import type { TimelineSectionData } from '@page-sections/core';
import Timeline from './Timeline.svelte';

it('resolves event icons and falls back to the category icon or layers', async () => {
	const section: TimelineSectionData = {
		type: 'timeline',
		id: 'icon-test',
		title: 'Timeline',
		start: '2020',
		end: '2024',
		clustering: false,
		initialScale: 0.01,
		categories: [
			{
				id: 'education',
				title: 'Education',
				color: '#8256b8',
				icon: 'school',
				events: [
					{
						id: 'university',
						title: 'University',
						type: 'period',
						start: '2020',
						end: '2021',
						icon: 'university'
					},
					{
						id: 'category',
						title: 'Category fallback',
						type: 'period',
						start: '2021',
						end: '2022',
						icon: 'unknown'
					}
				]
			},
			{
				id: 'unknown',
				title: 'Unknown',
				color: '#8256b8',
				icon: 'unknown',
				events: [
					{ id: 'fallback', title: 'Default fallback', type: 'period', start: '2022', end: '2023' }
				]
			}
		]
	};
	const screen = await render(Timeline, { props: { section } });
	for (const [id, icon] of [
		['university', 'university'],
		['category', 'school'],
		['fallback', 'layers']
	]) {
		await expect
			.poll(() => screen.container.querySelector(`[data-event="${id}"] svg`)?.getAttribute('class'))
			.toContain(`lucide-${icon}`);
	}
});
