import type { Post } from '../blog.js';

// Development-only examples, never eligible for publication or search indexing.
export const previewPosts: Post[] = [
	{
		id: 'preview-van',
		status: 'preview',
		publishedAt: '2026-03-01',
		image: '/assets/workshop/california.webp',
		text: {
			de: {
				slug: 'mein-vw-t3',
				title: 'Mein VW T3',
				introduction:
					'Vom Fahrerhaus bis zum Klappdach gibt es am California viel zu entdecken. In der Werkstatt lässt sich der Bus von allen Seiten ansehen.'
			},
			en: {
				slug: 'my-vw-t3',
				title: 'My VW T3',
				introduction:
					'From the cab to the pop-up roof, the California is full of little details. The workshop lets you see the van from every angle.'
			}
		}
	},
	{
		id: 'preview-web',
		status: 'preview',
		publishedAt: '2026-02-01',
		image: '/images/projects/spatial-elements-teaser.webp',
		text: {
			de: {
				slug: '3d-im-web',
				title: '3D im Web',
				introduction:
					'Das Fenster auf dem Monitor ist ein Stück HTML. Die Kamera im Raum bestimmt, wo das Fenster erscheint. So lassen sich die Links darin auch mit der Tastatur öffnen.'
			},
			en: {
				slug: '3d-on-the-web',
				title: '3D on the web',
				introduction:
					'The window on the monitor is HTML. The camera in the room determines where it appears, and you can still follow the links with a keyboard.'
			}
		}
	},
	{
		id: 'preview-birka',
		status: 'preview',
		publishedAt: '2026-01-01',
		image: '/images/projects/birka-bieber.webp',
		text: {
			de: {
				slug: 'birka-bieber',
				title: 'Birka Bieber',
				introduction:
					'Ein Blick hinter die Kulissen von Birka Bieber. Wie lässt sich eine Spielfigur auch auf einem kleinen Bildschirm sofort erkennen?'
			},
			en: {
				slug: 'birka-bieber',
				title: 'Birka Bieber',
				introduction:
					'Behind the scenes with Birka Bieber. What makes a game character instantly recognisable, even on a small screen?'
			}
		}
	}
];
