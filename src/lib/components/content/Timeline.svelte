<script lang="ts">
	import { TimelineSection } from '@page-sections/svelte';
	import type { TimelineSectionData } from '@page-sections/core';
	import {
		Award,
		Bike,
		BookOpen,
		Briefcase,
		Check,
		Code,
		GitPullRequest,
		GraduationCap,
		Heart,
		Layers,
		Palette,
		Plus,
		Rocket,
		School,
		Sprout,
		University,
		X
	} from '@lucide/svelte';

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
