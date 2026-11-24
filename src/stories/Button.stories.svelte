<script module>
	import { defineMeta } from '@storybook/addon-svelte-csf';
	import Button from './Button.svelte';
	import { fn } from 'storybook/test';
	const { Story } = defineMeta({
		title: 'Page Sections/Buttons',
		component: Button,
		tags: ['autodocs'],
		args: { onclick: fn() }
	});
</script>

<Story name="Primary" args={{ primary: true, label: 'Explore project' }} />
<Story name="Secondary" args={{ label: 'Source on GitHub' }} />
