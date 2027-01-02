import type { ContentPage } from '#lib/api/content.js';
import type { OnNavigate } from '$app/navigation';

let clearNames: (() => void) | undefined;

// Reuse the monitor keys. Only the current list and article header participate,
// even if a related-post card or hidden snapshot also references the post.
export function blogTransition(navigation: OnNavigate, content?: ContentPage) {
	clearNames?.();
	const to = navigation.to?.url;
	if (
		!content ||
		!to ||
		!document.startViewTransition ||
		matchMedia('(prefers-reduced-motion: reduce)').matches
	)
		return;

	const index = '/' + content.locale + '/blog';
	const path = to.pathname.replace(/\/$/, '');
	const post =
		content.magazine?.posts.find((item) => item.href.replace(/\/$/, '') === path) ??
		(path === index ? content.article : undefined);
	if (!post) return;
	const id = post.id;

	const restore = new Map<HTMLElement, string>();
	const release = () => {
		for (const [node, name] of restore) node.style.viewTransitionName = name;
		restore.clear();
		if (clearNames === release) clearNames = undefined;
	};
	clearNames = release;
	function mark(root: string) {
		for (const part of ['image', 'title']) {
			const key = CSS.escape(id + '-' + part);
			const nodes = document.querySelectorAll<HTMLElement>(
				root + ' [data-spatial-transition-key="' + key + '"]'
			);
			if (nodes.length !== 1) continue;
			const node = nodes[0];
			const rect = node.getBoundingClientRect();
			if (!rect.width || !rect.height || rect.bottom <= 0 || rect.top >= innerHeight) continue;
			restore.set(node, node.style.viewTransitionName);
			node.style.viewTransitionName = 'blog-' + part;
		}
	}
	const list = '.blog-panel',
		header = '#blog-heading';
	mark(content.article ? header : list);
	return new Promise<void>((resolve) => {
		try {
			const flight = document.startViewTransition(async () => {
				resolve();
				// Let Kit restore the old filter, scroll position and focus first.
				await navigation.complete;
				if (clearNames === release) mark(content.article ? list : header);
			});
			void flight.ready.catch(resolve);
			void flight.finished.then(release, release);
		} catch {
			release();
			resolve();
		}
	});
}
