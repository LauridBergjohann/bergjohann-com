import type { ImageData, MediaGridItem } from '@page-sections/core';
import type { BrickDetail } from '#lib/server/data/models.js';
import type { ShowcaseInspection } from '#lib/bricks/inspectionData.js';
import colors from '#lib/bricks/colors.de.json';
import { error } from '@sveltejs/kit';
import type { PageLoad } from './$types';
type BrickImage = BrickDetail['editorial']['included']['image'];

function sources(path: string, width: number) {
	const small = width === 1962 ? 1200 : 800;
	return (
		path.replace(/\.webp$/, '-' + small + '.webp') + ' ' + small + 'w, ' + path + ' ' + width + 'w'
	);
}

function picture(image: BrickImage, wide = false): ImageData {
	return {
		...image,
		src: image.src,
		srcset: sources(image.src, image.width),
		sizes: wide
			? '(min-width: 2300px) 50vw, (max-width: 1536px) 100vw, 1488px'
			: '(max-width: 640px) 100vw, (min-width: 2300px) 24vw, (max-width: 1536px) 48vw, 732px',
		aspect: wide ? 'none' : '4/3',
		objectFit: 'contain'
	};
}

export const load: PageLoad = async ({ params, parent, fetch }) => {
	const { locale, messages } = await parent();
	const response = await fetch('/api/models/' + encodeURIComponent(params.id) + '?lang=' + locale);
	if (!response.ok)
		error(
			response.status === 404 ? 404 : 502,
			response.status === 404 ? messages.error.notFound : messages.error.failed
		);
	const detail: BrickDetail = await response.json();
	const parts = await fetch(detail.inventory);
	if (!parts.ok) error(502, messages.error.failed);
	const inspection: ShowcaseInspection = await parts.json();
	if (locale === 'de') {
		inspection.title = 'Teileliste';
		for (const row of inspection.rows)
			if (row.color)
				row.color.name = colors[row.color.name as keyof typeof colors] ?? row.color.name;
	}
	// SvelteKit can replace page data before the outgoing 3D scene is released.
	// Resolve this route's gallery once, while its model is still available.
	const { element, editorial } = detail;
	const media = element.media?.map((item) =>
		item.kind === 'image'
			? {
					...item,

					srcset: sources(item.src, 1600),
					sizes: '(min-width: 2300px) 50vw, 100vw'
				}
			: item
	);
	return {
		...detail,
		title: detail.name,
		canonical: detail.href,
		inspection,
		element: { ...element, media },
		editorial: {
			headline: editorial.headline,
			panorama: editorial.panorama && picture(editorial.panorama, true),
			paragraphs: editorial.paragraphs,
			articles: editorial.features.map(({ id, headline, image, text }): MediaGridItem => ({
				id,
				headline,
				media: { kind: 'image', image: picture(image) },
				content: { body: text, format: 'text' }
			})),
			included: { ...editorial.included, image: picture(editorial.included.image) }
		}
	};
};
