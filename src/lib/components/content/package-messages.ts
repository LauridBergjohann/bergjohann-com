import type { Messages } from '#lib/i18n/messages.js';

/** Translation bridge for shared package labels not configured by page content.
 * Rendering and behavior remain in the package; translations come from /api/site. */
export type PackageMessages = Messages['components'];
const fixedLabels = {
	'Close popup': 'closePopup',
	'Close details': 'closePopup',
	Breadcrumb: 'breadcrumb',
	'Mobile pages': 'mobilePages',
	Tags: 'tags'
} as const;
function escapeAttribute(text: string) {
	return text.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;');
}
export function translatePackageHtml(html: string, messages: PackageMessages) {
	for (const [source, key] of Object.entries(fixedLabels))
		html = html.replaceAll(
			'aria-label="' + source + '"',
			'aria-label="' + escapeAttribute(messages[key]) + '"'
		);
	if (html.includes('data-spatial-assembly-controls')) {
		const a = messages.assembly;
		html = html
			.replaceAll(
				'aria-label="Previous building step"',
				'aria-label="' + escapeAttribute(a.backLabel) + '"'
			)
			.replaceAll(
				'aria-label="Next building step"',
				'aria-label="' + escapeAttribute(a.nextLabel) + '"'
			)
			.replaceAll('aria-label="Building step"', 'aria-label="' + escapeAttribute(a.step) + '"')
			.replaceAll(
				'aria-valuetext="Assembly overview"',
				'aria-valuetext="' + escapeAttribute(a.overview) + '"'
			)
			.replaceAll(': building steps"', ' · ' + escapeAttribute(a.steps) + '"')
			.replaceAll('>Previous</span>', '>' + escapeAttribute(a.previous) + '</span>')
			.replaceAll('>Next</span>', '>' + escapeAttribute(a.next) + '</span>')
			.replaceAll(
				'The building controls become available with the interactive 3D view.',
				escapeAttribute(a.hint)
			);
	}
	return html.replace(
		/aria-label="Show pages in ([^"]*)"/g,
		(_, title: string) =>
			'aria-label="' + escapeAttribute(messages.showPagesIn).replace('{title}', title) + '"'
	);
}
export function localizePackage(node: HTMLElement, messages: PackageMessages) {
	function apply() {
		for (const [source, key] of Object.entries(fixedLabels)) {
			node
				.querySelectorAll<HTMLElement>(
					'[aria-label="' + source + '"], [data-site-package-label="' + key + '"]'
				)
				.forEach((control) => {
					control.dataset.sitePackageLabel = key;
					if (control.getAttribute('aria-label') !== messages[key])
						control.setAttribute('aria-label', messages[key]);
				});
		}
		node.querySelectorAll('.ps-sidebar-navigation summary').forEach((control) => {
			const title = control.closest('li')?.querySelector(':scope > a')?.textContent?.trim() ?? '';
			const label = messages.showPagesIn.replace('{title}', title);
			if (control.getAttribute('aria-label') !== label) control.setAttribute('aria-label', label);
		});
	}
	const observer = new MutationObserver(apply);
	observer.observe(node, { childList: true, subtree: true });
	apply();
	return {
		update(value: PackageMessages) {
			messages = value;
			apply();
		},
		destroy() {
			observer.disconnect();
		}
	};
}
