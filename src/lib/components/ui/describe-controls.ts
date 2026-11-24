import { tooltip } from '@page-sections/svelte';
type Description = { text: string; language?: string };

/** Describe the package controls without duplicating their UI or tooltip behavior. */
export function describeControls(node: HTMLElement, descriptions: Description[]) {
	let cleanups: (() => void)[] = [];
	function update(items: Description[]) {
		cleanups.forEach((destroy) => destroy());
		cleanups = [];
		node
			.querySelectorAll<HTMLElement>('.ps-button-group > a, .ps-button-group > button')
			.forEach((control, index) => {
				const description = items[index];
				if (!description) return;
				if (description.language) {
					control.setAttribute('hreflang', description.language);
					control.setAttribute('lang', description.language);
					control.setAttribute('aria-label', description.text);
				}
				const action = tooltip(control, description.text);
				cleanups.push(() => action.destroy());
			});
	}
	update(descriptions);
	return { update, destroy: () => cleanups.forEach((destroy) => destroy()) };
}
