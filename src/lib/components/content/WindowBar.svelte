<script lang="ts">
	import type CodeXml from '@lucide/svelte/icons/code-xml';
	let { icon: Icon, title }: { icon: typeof CodeXml; title: string } = $props();
</script>

<span class="window-bar">
	<Icon aria-hidden="true" strokeWidth={2.25} />
	<strong>{title}</strong>
	<!-- These are part of the window illustration, never additional controls. -->
	<svg
		class="controls"
		aria-hidden="true"
		viewBox="0 0 84 22"
		fill="none"
		stroke-width="3.5"
		stroke-linecap="round"
		stroke-linejoin="round"
	>
		<path stroke="#004737" d="M5 17h14" />
		<rect stroke="#007b5f" x="35" y="4" width="14" height="14" rx="1.5" />
		<path stroke="#00b78d" d="M65 4l14 14m0-14L65 18" />
	</svg>
</span>

<style>
	.window-bar {
		display: flex;
		align-items: center;
		box-sizing: border-box;
		gap: 0.41em;
		padding: 0 0.64em;
		width: 100%;
		height: 100%;
		font: 720 var(--caption, 26px)/1 var(--ps-font-family, Arial, sans-serif);
		letter-spacing: -0.02em;
		white-space: nowrap;
	}
	.window-bar :global(svg:first-child) {
		width: 1.12em;
		height: 1.12em;
		color: var(--window-icon, inherit);
		flex: none;
	}
	strong {
		font-weight: inherit;
		overflow: hidden;
		text-overflow: ellipsis;
	}
	.controls {
		flex: none;
		margin-left: auto;
		box-sizing: content-box;
		width: 3.2em;
		height: 0.84em;
		padding: 0.12em 0.2em;
		border-radius: 0.24em;
		background: var(--control-background, #e0f3ed);
	}
	@container (max-width: 180px) {
		.controls {
			width: 2.45em;
		}
	}
</style>
