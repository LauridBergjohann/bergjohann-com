import tags from './data/blog/tags.json';
import type { ContentSource, PageDocument, Post } from './content-model';
import order from './data/pages/index.json';

// Eager, server-only imports are bundled into the deployment. No runtime filesystem
// or sibling checkout is required. check:content validates these documents before builds.
const files = import.meta.glob<PageDocument>('./data/pages/*.page.json', {
	eager: true,
	import: 'default'
});

const pageDocuments: readonly PageDocument[] = order.map((id) => {
	const document = files[`./data/pages/${id}.page.json`];
	if (!document) throw new Error(`Missing page document: ${id}.page.json`);
	return document;
});

export const localContent: ContentSource = {
	pages: pageDocuments,
	posts: Object.values(
		import.meta.glob<Post>('./data/blog/blog-*.json', { eager: true, import: 'default' })
	),
	tags
};
