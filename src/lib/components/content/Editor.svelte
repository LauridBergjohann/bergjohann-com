<script lang="ts">
	import CodeXml from '@lucide/svelte/icons/code-xml';
	import type { Locale } from '#lib/i18n/locale.js';
	let { locale }: { locale: Locale } = $props();
	const de = $derived(locale === 'de');
</script>

<div class="editor" data-portal-item="desktop-software" aria-hidden="true">
	<span class="bar">
		<span class="lights" aria-hidden="true"><i></i><i></i><i></i></span><CodeXml
			size={39}
			strokeWidth={2.8}
		/>Software
	</span>
	<span class="tabs" aria-hidden="true"><span><b>◆</b> Hero.svelte</span></span>
	<code aria-hidden="true">
		<span><b>&lt;script&gt;</b></span>
		<span>&nbsp;&nbsp;<em>const</em> <i>name</i> = <strong>'Laurid'</strong>;</span>
		<span><b>&lt;/script&gt;</b></span>
		<span class="blank"></span>
		<span>
			<b>&lt;h1&gt;</b>{de ? 'Hallo, ich bin ' : 'Hi, I’m '}<i>{'{name}'}</i>.<b>&lt;/h1&gt;</b>
		</span>
		<span class="blank"></span>
		<span><u>&lt;Hero</u> <i>{'{scene}'}</i> <u>/&gt;</u></span>
	</code>
</div>

<style>
	.editor {
		box-sizing: border-box;
		width: 540px;
		height: 366px;
		overflow: hidden;
		border: 2px solid #494a53;
		border-radius: 20px;
		box-shadow:
			0 10px 24px #25173560,
			0 2px 6px #241e3844;
		font-family: var(--ps-font-family, Arial, sans-serif);
		text-align: left;
		line-height: 1.45;
	}

	.editor {
		background: #20232afa;
		color: #f7f8fb;
		border-color: #494a53;
	}
	.bar {
		height: 55px;
		display: flex;
		align-items: center;
		gap: 15px;
		padding-inline: 18px;
		font-size: 34px;
		font-weight: 720;
		letter-spacing: -0.02em;
		line-height: 1;
		background: #fff5;
		border-bottom: 2px solid #63515121;
	}
	.editor .bar {
		background: #181b20;
	}
	.editor :global(svg) {
		color: #50edcb;
	}
	.lights {
		display: flex;
		gap: 11px;
		margin-right: 19px;
	}
	.lights i {
		width: 18px;
		height: 18px;
		border-radius: 50%;
		background: #ff6059;
	}
	.lights i:nth-child(2) {
		background: #ffbf30;
	}
	.lights i:last-child {
		background: #34c749;
	}
	.tabs {
		display: flex;
		height: 52px;
		padding: 6px 0 0 24px;
		background: #2a2d34;
	}
	.tabs span {
		background: #20232a;
		border-radius: 11px 11px 0 0;
		padding: 4px 24px;
		font-size: 25px;
		font-weight: 600;
	}
	.tabs b {
		color: #ff7451;
	}
	code {
		display: grid;
		padding: 12px 0;
		font:
			550 26px/1.25 Consolas,
			monospace;
		letter-spacing: -0.025em;
		counter-reset: line;
	}
	code span {
		white-space: pre;
	}
	code span::before {
		counter-increment: line;
		content: counter(line);
		display: inline-block;
		width: 64px;
		padding-left: 21px;
		color: #99a2b3;
	}
	code b {
		color: #ff7b8b;
	}
	code strong {
		color: #ffda7c;
	}
	code em {
		color: #76aaff;
		font-style: normal;
	}
	code i {
		color: #81ebf8;
		font-style: normal;
	}
	code u {
		color: #dfabff;
		text-decoration: none;
	}
	:global(html[data-theme='dark']) .editor {
		border-color: #58647c;
		background: #111621fa;
		color: #d8e1ef;
		filter: brightness(0.82);
	}
	:global(html[data-theme='dark']) .bar {
		background: #222b38;
	}
</style>
