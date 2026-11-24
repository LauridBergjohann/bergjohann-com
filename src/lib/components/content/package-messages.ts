/** Page Sections 0.8 has two fixed English chrome strings. Keep this bridge
 * until the package exposes labels; all translations come from the site API. */
export type PackageMessages = { date: string; closePopup: string };
export function translatePackageHtml(html: string, messages: PackageMessages) {
	const escaped = messages.closePopup
		.replaceAll('&', '&amp;')
		.replaceAll('"', '&quot;')
		.replaceAll('<', '&lt;');
	return html.replaceAll('aria-label="Close popup"', 'aria-label="' + escaped + '"');
}
export function localizePackage(node: HTMLElement, messages: PackageMessages) {
	function apply() {
		node.querySelectorAll('.ps-timeline .axis-caption').forEach((caption) => {
			if (caption.textContent !== messages.date) caption.textContent = messages.date;
		});
		node.querySelectorAll('.ps-popup-close').forEach((button) => {
			if (button.getAttribute('aria-label') !== messages.closePopup)
				button.setAttribute('aria-label', messages.closePopup);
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
