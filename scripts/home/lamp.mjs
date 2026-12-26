import { assemble, at, box, rod, wire } from '../model-making/geometry.mjs';

// Monitor-local measurements in millimetres. The centre of its top bezel
// is at (52, 428, -255).
export function screenBar() {
	const graphite = '#232429',
		rubber = '#15161a',
		edge = '#515053';
	at([52, 0, 0], [0, 0, 0], () => {
		// Padded saddle, two gripping lips and the tilt hinge.
		box([0, 429, -254.5], [47, 2.4, 18], rubber, 0.7, 'rubber');
		box([0, 432, -253], [48, 4.6, 22], graphite, 1.3);
		box([0, 425.7, -245.4], [47, 7.2, 3.8], graphite, 1);
		box([0, 417, -265], [43, 29, 5.5], rubber, 2, 'rubber');
		box([0, 434, -230], [36, 6.6, 36], graphite, 1.65);
		rod([-21, 435, -224], [21, 435, -224], 4.7, edge, 'metal', 28);
		// Anodised housing with a recessed warm diffuser, turned towards the pad.
		const tube = (x0, x1, r, c, m = 'metal') => rod([x0, 439, -210], [x1, 439, -210], r, c, m, 48);
		tube(-229, 229, 10.4, '#424247');
		for (const s of [-1, 1]) {
			tube(s * 229, s * 230.3, 10.55, '#ac8c68');
			tube(s * 230.3, s * 234, 10.3, graphite, 'paint');
			tube(s * 234, s * 234.8, 8.9, rubber, 'rubber');
		}
		at([0, 439, -210], [-0.7, 0, 0], () => {
			box([0, -9.6, 0], [449, 2.8, 11], rubber, 1);
			box([0, -10.9, 0], [444, 0.8, 7.6], '#ffb85a', 0.32, 'light');
		});
		for (const x of [180, 195, 210])
			rod([x, 449, -210], [x, 449.6, -210], 2.7, '#76747a', 'paint', 16);
		box([210, 446, -202.2], [3.6, 0.8, 0.85], '#ffce87', 0.3, 'light');
		wire(
			[
				[-9, 434, -226],
				[-12, 435, -251],
				[-14, 426, -272],
				[-10, 338, -299],
				[0, 209, -299]
			],
			1.65,
			rubber,
			'rubber',
			true
		);
	});
	// Overlapping cones approximate the width of the diffuser. They travel
	// with the screen, including the smaller layout in portrait orientation.
	return assemble('ScreenBar', {
		// Linear emissive RGB, independent of the three spots illuminating the desk.
		emissive: { light: [1, 0.54, 0.13] },
		spots: [-163, 0, 163].map((x) => ({
			position: [52 + x, 425, -198],
			intensity: x === 0 ? 0.29 : 0.34,
			angle: 1.16,
			tilt: -0.59,
			color: '#ffc580'
		}))
	}).doc;
}
