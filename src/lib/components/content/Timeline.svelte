<script lang="ts">
	import { TimelineSection } from '@page-sections/svelte';
	import type { TimelineSectionData } from '@page-sections/core';
	import Award from '@lucide/svelte/icons/award';
	import Bike from '@lucide/svelte/icons/bike';
	import BookOpen from '@lucide/svelte/icons/book-open';
	import Briefcase from '@lucide/svelte/icons/briefcase';
	import Check from '@lucide/svelte/icons/check';
	import Code from '@lucide/svelte/icons/code';
	import GitPullRequest from '@lucide/svelte/icons/git-pull-request';
	import GraduationCap from '@lucide/svelte/icons/graduation-cap';
	import Heart from '@lucide/svelte/icons/heart';
	import Layers from '@lucide/svelte/icons/layers';
	import Palette from '@lucide/svelte/icons/palette';
	import Plus from '@lucide/svelte/icons/plus';
	import Rocket from '@lucide/svelte/icons/rocket';
	import School from '@lucide/svelte/icons/school';
	import Sprout from '@lucide/svelte/icons/sprout';
	import University from '@lucide/svelte/icons/university';
	import X from '@lucide/svelte/icons/x';

	let { section }: { section: Omit<TimelineSectionData, 'type'> } = $props();
	// Explicit imports keep the site's icon set small while extending the package defaults.
	const icons: Record<string, typeof Layers> = {
		award: Award,
		bike: Bike,
		'book-open': BookOpen,
		briefcase: Briefcase,
		check: Check,
		code: Code,
		'git-pull-request': GitPullRequest,
		'graduation-cap': GraduationCap,
		heart: Heart,
		layers: Layers,
		palette: Palette,
		plus: Plus,
		rocket: Rocket,
		school: School,
		sprout: Sprout,
		university: University,
		x: X
	};
</script>

<TimelineSection {section}>
	{#snippet eventIcon(event)}
		{const category = $derived(
			section.categories.find((category) => category.events.includes(event))
		)}
		{const Glyph = $derived(icons[event.icon ?? ''] ?? icons[category?.icon ?? ''] ?? Layers)}
		<Glyph size={16} aria-hidden="true" />
	{/snippet}
</TimelineSection>
