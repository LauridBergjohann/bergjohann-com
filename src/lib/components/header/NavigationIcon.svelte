<script lang="ts">
	import House from '@lucide/svelte/icons/house';
	import NotebookPen from '@lucide/svelte/icons/notebook-pen';
	import FolderCode from '@lucide/svelte/icons/folder-code';
	import PanelsTopLeft from '@lucide/svelte/icons/panels-top-left';
	import Boxes from '@lucide/svelte/icons/boxes';
	import Wrench from '@lucide/svelte/icons/wrench';
	import UserRound from '@lucide/svelte/icons/user-round';
	import Route from '@lucide/svelte/icons/route';
	import BookOpen from '@lucide/svelte/icons/book-open';
	import Heart from '@lucide/svelte/icons/heart';
	import ShieldCheck from '@lucide/svelte/icons/shield-check';
	import FileText from '@lucide/svelte/icons/file-text';
	import LayoutGrid from '@lucide/svelte/icons/layout-grid';

	const icons = {
		house: House,
		'notebook-pen': NotebookPen,
		'folder-code': FolderCode,
		'panels-top-left': PanelsTopLeft,
		boxes: Boxes,
		wrench: Wrench,
		'user-round': UserRound,
		route: Route,
		'book-open': BookOpen,
		heart: Heart,
		'shield-check': ShieldCheck,
		'file-text': FileText,
		'layout-grid': LayoutGrid
	};
	let { name }: { name?: string } = $props();
	const Glyph = $derived(icons[name as keyof typeof icons] ?? FileText);
</script>

<Glyph size={20} aria-hidden="true" />
