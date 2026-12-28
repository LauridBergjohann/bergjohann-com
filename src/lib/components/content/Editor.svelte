<script lang="ts">
	import CodeXml from '@lucide/svelte/icons/code-xml';
	import type { Locale } from '#lib/i18n/locale.js';

	let { locale }: { locale: Locale } = $props();
</script>

<div class="editor" data-portal-item="desktop-software" aria-hidden="true">
	<span class="bar">
		<span class="lights"></span><CodeXml size={30} strokeWidth={2.5} />Software
	</span>
	<span class="tree">
		<strong>Explorer</strong>
		<b>⌄ &nbsp;website</b>
		<span class="folder">src</span>
		<span class="folder indent">lib</span>
		<span class="selected"><b>◆</b> Hero.svelte</span>
		<span class="file"><b>◆</b> Card.svelte</span>
		<span class="file"><i>TS</i> scene.ts</span>
		<span class="folder indent">routes</span>
		<span class="file"><b>◆</b> +page.svelte</span>
		<span class="folder closed">static</span>
		<span><i>＃</i> app.css</span>
		<span><em>{'{}'}</em> package.json</span>
	</span>
	<span class="tabs">
		<span><b>◆</b> Hero.svelte &nbsp;×</span>
		<span><i>TS</i> scene.ts &nbsp;×</span>
	</span>
	<code>
		<span><b>&lt;script</b> <i>lang</i>=<strong>"ts"</strong><b>&gt;</b></span>
		<span>&nbsp;&nbsp;<em>import</em> {'{ scene }'} <em>from</em> <strong>'./scene'</strong>;</span>
		<span>&nbsp;</span>
		<span>
			&nbsp;&nbsp;<em>const</em> <i>title</i> =
			<strong>'{locale === 'de' ? 'Projekte' : 'Projects'}'</strong>;
		</span>
		<span>&nbsp;&nbsp;<em>const</em> <i>items</i> = scene.layers;</span>
		<span><b>&lt;/script&gt;</b></span>
		<span>&nbsp;</span>
		<span><b>&lt;section</b> <i>class</i>=<strong>"hero"</strong><b>&gt;</b></span>
		<span>&nbsp;&nbsp;<b>&lt;h1&gt;</b>{'{title}'}<b>&lt;/h1&gt;</b></span>
		<span>&nbsp;&nbsp;<em>{'{#each items as item}'}</em></span>
		<span>&nbsp;&nbsp;&nbsp;&nbsp;<b>&lt;p&gt;</b>{'{item.name}'}<b>&lt;/p&gt;</b></span>
		<span>&nbsp;&nbsp;<em>{'{/each}'}</em></span>
		<span><b>&lt;/section&gt;</b></span>
	</code>
	<span class="status">
		<span>⑂ &nbsp;main</span> UTF-8 &nbsp;&nbsp; LF &nbsp;&nbsp; &lt;/&gt; Svelte
	</span>
</div>

<style>
	.editor {
		position: relative;
		box-sizing: border-box;
		width: 540px;
		height: 366px;
		display: grid;
		grid-template: 43px 34px 1fr 23px / 147px 1fr;
		overflow: hidden;
		background: #1c232b;
		border: 2px solid #525b64;
		border-radius: 20px;
		box-shadow:
			0 10px 24px #25173560,
			0 2px 6px #241e3844;
		font: 500 15px/1.2 var(--ps-font-family, Arial, sans-serif);
		text-align: left;
		letter-spacing: 0;
		color: #e0e6f0;
	}
	.bar,
	.status {
		grid-column: 1 / -1;
		display: flex;
		align-items: center;
		padding: 0 18px;
		background: #2b323a;
	}
	.bar {
		font-size: 26px;
		font-weight: 720;
		gap: 12px;
		color: white;
	}
	.lights {
		width: 15px;
		height: 15px;
		border-radius: 50%;
		margin-right: 56px;
		background: #ff6257;
		box-shadow:
			23px 0 #ffbc34,
			46px 0 #27d35b;
	}
	.tree {
		grid-row: 2 / span 2;
		display: flex;
		flex-direction: column;
		background: #161d22;
		font-size: 14px;
		line-height: 23px;
		white-space: nowrap;
	}
	.tree > * {
		padding-left: 12px;
	}
	.tree strong {
		text-transform: uppercase;
		font-size: 12px;
		line-height: 34px;
		letter-spacing: 1px;
		color: #b1bdc8;
	}
	.tree .indent {
		padding-left: 23px;
	}
	.folder::before {
		content: '⌄  ▰ ';
		color: #efbf68;
	}
	.closed::before {
		content: '›  ▰ ';
	}
	.tree .file,
	.tree .selected {
		padding-left: 36px;
	}
	.selected {
		background: #394750;
		color: white;
	}
	.tabs {
		display: flex;
		background: #141a20;
	}
	.tabs span {
		padding: 8px 13px;
		color: #b5c3cc;
	}
	.tabs span:first-child {
		color: white;
		background: #1c232b;
		box-shadow: inset 0 2px #59d9b2;
	}
	span b {
		color: #ff754c;
	}
	i,
	em {
		font-style: normal;
	}
	i {
		color: #70cbff;
	}
	em {
		color: #d3a6ff;
	}
	code {
		display: block;
		font:
			16px/19px Consolas,
			monospace;
		padding: 7px 0;
		counter-reset: line;
		color: #e2e8ee;
	}
	code > span {
		display: block;
		white-space: pre;
	}
	code > span::before {
		counter-increment: line;
		content: counter(line);
		display: inline-block;
		width: 26px;
		margin-right: 13px;
		text-align: right;
		color: #8798a6;
	}
	code span b {
		color: #ff8c9c;
		font-weight: inherit;
	}
	code strong {
		color: #f9d179;
		font-weight: inherit;
	}
	.status {
		justify-content: space-between;
		font-size: 13px;
		background: #184957;
	}
</style>
