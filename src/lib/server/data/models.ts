import { getSpatialListItems } from '@spatial-elements/core';
import { isSpatialResource } from '@spatial-elements/core/spatial-element/validation';
import type { SpatialElementData, SpatialScene } from '@spatial-elements/sveltekit';
import { pathFor, type Locale } from '#lib/i18n/locale.js';
import builds from './bricks/models.json';
import sets from './bricks/collections.json';
import references from './bricks/references.json';
import room from './bricks/environment.json';
import previews from './bricks/preview.json';
import collection from './pages/brick-design.page.json';
import making from './pages/model-making.page.json';

type Build = (typeof builds)[number];
// Validate imported geometry once on the server. Scene-level checks also cover
// the numeric tuples and placement options widened by the JSON imports.
function resource(value: unknown, id: string) {
	if (!isSpatialResource(value)) throw new Error('Invalid model resource ' + id);
	return value;
}
const previewById = new Map(
	Object.entries(previews).map(([id, value]) => [id, resource(value, id)])
);
for (const { id, base } of builds) {
	resource(base.geometry.low, id + '.low');
	resource(base.geometry.high, id + '.high');
	if (!previewById.has(id)) throw new Error('Missing model preview ' + id);
}
const environment = room as unknown as SpatialScene['environment'];
const home = (locale: Locale) => pathFor(locale, collection.slugs[locale]);
const breadcrumbs = (locale: Locale) => [
	{ label: making.title[locale], href: pathFor(locale, making.slugs[locale]) },
	{ label: collection.title[locale] }
];

export function modelSummaries(locale: Locale) {
	return builds.map(({ id, name, description, base }) => ({
		id,
		name: name[locale],
		description: description[locale],
		image: base.fallbackImage,
		href: home(locale) + '/' + id,
		geometry: base.geometry.low.url
	}));
}

function elementFor(model: Build, locale: Locale): SpatialElementData {
	const { id, base, steps, designer, age, bricks, series, description } = model;
	const title = model.name[locale],
		de = locale === 'de';
	return {
		...(base as unknown as Pick<
			SpatialElementData,
			| 'id'
			| 'geometry'
			| 'modelSequence'
			| 'hdr'
			| 'camera'
			| 'carouselView'
			| 'environmentOptions'
			| 'fallbackImage'
			| 'fallbackImageSize'
		>),
		id,
		brandId: 'bricks',
		title,
		pageTitle: title + ' · ' + collection.title[locale] + ' | Bergjohann',
		eyebrow: series ?? (de ? 'Brick-Design · Eigenentwurf' : 'Brick design · Original design'),
		description: description[locale],
		environment,
		features: [
			{
				label: steps + (de ? ' Bauschritte' : ' building steps'),
				href: '#assembly-instructions',
				marker: '↗'
			},
			{
				label: bricks.toLocaleString(locale) + (de ? ' Steine' : ' bricks'),
				href: '#parts-list',
				marker: '↗'
			},
			{
				label: (de ? 'Entwurf von ' : 'Designed by ') + designer,
				iconPath: 'M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2 M16 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0'
			},
			{
				label: de ? 'Ab ' + age + ' Jahren' : 'Recommended age ' + age + '+',
				iconPath: 'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0 M8 14q4 5 8 0 M9 9h.01 M15 9h.01'
			}
		],
		breadcrumbs: [
			breadcrumbs(locale)[0],
			{ label: collection.title[locale], href: home(locale) },
			{ label: title }
		]
	};
}

export function modelGrid(locale: Locale) {
	const title =
		locale === 'de' ? 'Welches Modell baust du als Nächstes?' : 'Choose your next build';
	return {
		id: 'brick-builds',
		type: 'cardGrid' as const,
		title,
		headline: title,
		headingLevel: 2 as const,
		cardSize: 'l' as const,
		mediaAspect: '3/2' as const,
		list: modelSummaries(locale).map(({ id, name, description, image, href }) => ({
			id,
			title: name,
			description,
			image: { src: image, alt: name },
			href
		}))
	};
}

export function modelCollection(locale: Locale) {
	const elements = builds.map((m) => elementFor(m, locale));
	const list = getSpatialListItems(elements, home(locale));
	const scene: SpatialScene = {
		kind: 'scene',
		id: 'bricks',
		title: collection.title[locale],
		href: home(locale),
		environment,
		fallbackImage: '/assets/playground/hero/desktop.webp',
		portraitFallbackImage: '/assets/playground/hero/portrait.webp',
		camera: {
			position: [0, 0.565, 1.08],
			target: [0, 0.164, 0],
			fov: 36,
			minAspect: 1.66,
			previewParallax: 0.56
		},
		portraitCamera: {
			position: [0, 1.12, 1.1],
			target: [0, 0.225, 0.02],
			fov: 42,
			minAspect: 0.54
		},
		compactCamera: { position: [0, 0.52, 1.09], target: [0, 0.14, 0], fov: 36 },
		placements: elements.map((e, i) => ({
			id: e.id,
			...e.environmentOptions?.placement,
			object: {
				...e,
				kind: 'object',
				href: list[i].href,
				geometry: {
					...e.geometry,
					heroLod: 'auto',
					// The station and truck span about 600 px at desktop size. Their
					// low meshes already have over a million triangles each.
					heroLodPixels: 820,
					preview: previewById.get(e.id)
				}
			}
		}))
	};
	return {
		models: modelSummaries(locale),
		title: scene.title,
		description: collection.description[locale],
		intro: collection.sections[0].blocks[0].text[locale],
		introHeading: collection.sections[0].headline[locale],
		gridHeading: modelGrid(locale).headline,
		slugs: collection.slugs,
		breadcrumbs: breadcrumbs(locale),
		list,
		scene
	};
}

export function modelDetail(id: string, locale: Locale) {
	const model = builds.find((b) => b.id === id);
	if (!model) return;
	const { editorial: story, steps, age, bricks, designer, assemblyView, downloads } = model;
	const de = locale === 'de';
	const element = elementFor(model, locale);
	element.media = [
		{
			kind: 'minimap',
			id: 'three-dimensional-view',
			label: de ? 'Interaktive 3D-Ansicht' : 'Interactive 3D view'
		},
		...model.media.map((m) => ({
			...m,
			kind: 'image' as const,
			label: m.label[locale],
			alt: m.alt[locale],
			fit: m.fit === 'cover' ? ('cover' as const) : ('contain' as const)
		}))
	];
	const localizedImage = (img: typeof story.included.image) => ({ ...img, alt: img.alt[locale] });
	const related = model.related.flatMap((key) =>
		builds.filter((b) => b.id === key).map((b) => elementFor(b, locale))
	);
	return {
		...modelSummaries(locale).find((m) => m.id === id)!,
		element,
		breadcrumb: element.breadcrumbs,
		slugs: { de: collection.slugs.de + '/' + id, en: collection.slugs.en + '/' + id },
		steps,
		age,
		bricks,
		designer,
		assemblyView,
		downloads,
		inventory: '/assets/inspection/' + id + '.json',
		editorial: {
			headline: story.headline[locale],
			paragraphs: story.paragraphs?.[locale],
			panorama: story.panorama && localizedImage(story.panorama),
			features: story.articles.map((a) => ({
				id: a.id,
				headline: a.headline[locale],
				text: a.text[locale],
				image: localizedImage(a.image)
			})),
			included: {
				image: localizedImage(story.included.image),
				content: {
					blocks: [
						{
							type: 'itemList' as const,
							items: story.included.items.map((i) => ({
								...i,
								title: i.title[locale],
								description: 'description' in i ? i.description?.[locale] : undefined
							}))
						}
					]
				}
			}
		},
		relatedIntroduction: de
			? 'Kombiniere dieses Modell mit einem unserer anderen Entwürfe.'
			: 'Try combining this build with one of our other designs.',
		related: getSpatialListItems(related, home(locale)),
		collections: model.collections.map((c) => {
			const group = sets[c.id as keyof typeof sets];
			return {
				title: group.title[locale],
				introduction: group.introduction[locale],
				cardSize: group.cardSize === 's' ? ('s' as const) : ('m' as const),
				list: c.refs.map((key) => {
					const ref = references[key as keyof typeof references];
					const title = ref.title[locale];
					return {
						id: key,
						eyebrow: key,
						title,
						href: ref.href,
						image: { src: ref.src, alt: title }
					};
				})
			};
		})
	};
}
export type BrickCollection = ReturnType<typeof modelCollection>;
export type BrickDetail = NonNullable<ReturnType<typeof modelDetail>>;
