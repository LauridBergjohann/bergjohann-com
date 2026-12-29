<script lang="ts">
	import Sun from '@lucide/svelte/icons/sun';
	import Moon from '@lucide/svelte/icons/moon';
	import Menu from '@lucide/svelte/icons/menu';
	import Search from '@lucide/svelte/icons/search';
	import Settings from '@lucide/svelte/icons/settings';
	import CodeXml from '@lucide/svelte/icons/code-xml';
	import BriefcaseBusiness from '@lucide/svelte/icons/briefcase-business';
	const icons = {
		sun: Sun,
		moon: Moon,
		menu: Menu,
		search: Search,
		settings: Settings,
		github: CodeXml,
		linkedin: BriefcaseBusiness
	};
	let { id, size = 24 }: { id: keyof typeof icons; size?: number } = $props();
	const Glyph = $derived(icons[id]);
</script>

<Glyph {size} aria-hidden="true" />
