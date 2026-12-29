import type { SpatialMessagesInput } from '@spatial-elements/core/spatial-element/messages';
export const germanControls: SpatialMessagesInput = {
	navigation: {
		current: 'Aktuelles Modell',
		overview: 'Übersicht',
		sections: 'Abschnitte',
		media: 'Produktmedien',
		highlights: 'Besonderheiten',
		previousMedia: 'Vorheriges Medium',
		nextMedia: 'Nächstes Medium',
		previousSections: 'Vorherige Abschnitte',
		nextSections: 'Nächste Abschnitte'
	},
	carousel: {
		navigation: 'Karussellnavigation',
		previous: 'Vorheriges Modell',
		next: 'Nächstes Modell',
		selection: '{title} · Modellauswahl',
		select: '{title} auswählen',
		more: 'Mehr über {title}'
	},
	hero: {
		models: 'Modelle in der Szene',
		interactive: 'Interaktive Elemente hervorheben',
		highlight: 'Interaktive Modelle hervorheben',
		top: 'Nach oben',
		scroll: 'Beispiele entdecken'
	},
	controls: {
		help: '3D-Steuerung',
		overview: 'Zur Übersicht',
		closeHelp: 'Hilfe schließen',
		detailView: 'Detailansicht',
		fullscreen: 'Vollbild',
		stepFocus: 'Neue Teile hervorheben',
		fullMaterial: 'Alle Materialien anzeigen'
	},
	interactionHelp: {
		title: 'In 3D entdecken',
		rotate: 'Drehen',
		zoom: 'Zoomen',
		pan: 'Verschieben',
		mouseRotate: 'Mit gedrückter linker Maustaste ziehen',
		mouseZoom:
			'Strg oder ⌘ gedrückt halten und scrollen oder mit zwei Fingern auf dem Trackpad zoomen',
		mousePan: 'Mit gedrückter rechter Maustaste ziehen',
		mouseNavigationHint: 'Du kannst auch eine {spacemouse} verwenden.',
		spaceMousePermission:
			'Erlaube den Zugriff auf den lokalen 3Dconnexion-Treiber, um deine SpaceMouse zu verwenden. Bestätige mit OK und erlaube den Zugriff im Browser.',
		spaceMouseTitle: 'SpaceMouse für die 3D-Steuerung verbinden',
		spaceMouseConnected: 'SpaceMouse verbunden. Zum Trennen klicken.',
		spaceMouseConnecting: 'Suche nach SpaceMouse. Zum Abbrechen klicken.',
		spaceMouseReady: 'SpaceMouse verbunden. Du kannst das Modell jetzt steuern.',
		spaceMouseCancelled: 'Suche nach SpaceMouse abgebrochen.',
		spaceMousePermissionTitle: 'Zugriff auf SpaceMouse erlauben',
		spaceMouseUnavailableTitle: 'SpaceMouse nicht verfügbar',
		spaceMouseUnavailable:
			'Prüfe, ob deine SpaceMouse angeschlossen und der 3Dconnexion-Treiber gestartet ist.',
		spaceMouseDiscover: 'SpaceMouse entdecken',
		spaceMouseClose: 'Schließen',
		spaceMouseConfirm: 'OK',
		spaceMouseDenied: 'Zugriff auf die SpaceMouse verweigert.',
		touchRotate: 'Mit einem Finger ziehen',
		touchZoom: 'Zwei Finger auseinander- oder zusammenziehen',
		touchPan: 'Mit zwei Fingern ziehen',
		touchHint: 'Berühre das Modell, um es zu bewegen.',
		touchScrollHint: 'Streiche neben dem Modell, um zu scrollen.'
	}
};
