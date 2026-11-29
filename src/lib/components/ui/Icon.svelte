<script lang="ts">
	import { Sun, Moon, Menu, Search, Settings, CodeXml, BriefcaseBusiness } from '@lucide/svelte';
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
