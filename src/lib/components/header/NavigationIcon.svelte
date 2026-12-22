<script lang="ts">
	import House from '@lucide/svelte/icons/house';
	import NotebookPen from '@lucide/svelte/icons/notebook-pen';
	import SquareCode from '@lucide/svelte/icons/square-code';
	import LayoutPanelTop from '@lucide/svelte/icons/layout-panel-top';
	import Boxes from '@lucide/svelte/icons/boxes';
	import Gamepad2 from '@lucide/svelte/icons/gamepad-2';
	import ToyBrick from '@lucide/svelte/icons/toy-brick';
	import Car from '@lucide/svelte/icons/car';
	import Ship from '@lucide/svelte/icons/ship';
	import Anchor from '@lucide/svelte/icons/anchor';
	import TrainFrontTunnel from '@lucide/svelte/icons/train-front-tunnel';
	import Wrench from '@lucide/svelte/icons/wrench';
	import Bus from '@lucide/svelte/icons/bus';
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
		'square-code': SquareCode,
		'layout-panel-top': LayoutPanelTop,
		boxes: Boxes,
		'gamepad-2': Gamepad2,
		'toy-brick': ToyBrick,
		car: Car,
		ship: Ship,
		anchor: Anchor,
		'train-front-tunnel': TrainFrontTunnel,
		wrench: Wrench,
		bus: Bus,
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
