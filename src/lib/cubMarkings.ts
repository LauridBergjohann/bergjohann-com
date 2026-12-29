import {
	BufferGeometry,
	CanvasTexture,
	DoubleSide,
	Float32BufferAttribute,
	Mesh,
	MeshPhongMaterial,
	SRGBColorSpace
} from 'three';

// One alpha atlas for both sides. The worker has no DOM, and registration
// strokes must keep their proportions even without locally installed fonts.
export function cubMarkings(stations: number[][]) {
	const g =
		typeof OffscreenCanvas === 'undefined'
			? document.createElement('canvas').getContext('2d')
			: new OffscreenCanvas(1024, 512).getContext('2d');
	if (!g) throw new Error('Cannot draw Cub markings');
	const canvas = g.canvas;
	canvas.width = 1024;
	canvas.height = 512;
	const ink = '#18202b',
		yellow = '#ffbd00';
	const letters = new Path2D(
		'M48 218V38H80L139 159V38H171V218H139L80 99V218Z' +
			'M244 38H275V218H237V83L206 103V67Z' +
			'M329 96V57L349 38H435L454 57V121L365 183H454V218H328V165L417 103V72H365V96Z' +
			'M512 38H599L619 58V86H583V72H531V113H600L619 131V199L600 218H512L494 199V58ZM531 146V184H582V146Z' +
			'M683 38H771L789 56V98H752V72H700V184H752V157H789V200L771 218H683L663 198V57Z'
	);
	g.save();
	g.translate(18, 0);
	g.transform(1.19, 0, -0.09, 1, 0, 0);
	g.lineWidth = 17;
	g.lineJoin = 'round';
	g.strokeStyle = ink;
	g.stroke(letters);
	g.fillStyle = yellow;
	g.fill(letters, 'evenodd');
	g.restore();
	g.fillStyle = ink;
	g.fill(new Path2D('M394 279C95 371 180 480 490 440C87 556 -16 380 394 279Z'));
	g.fillStyle = yellow;
	g.fill(new Path2D('M355 305C172 373 245 457 420 434C165 499 97 377 355 305Z'));
	g.fillStyle = ink;
	g.textAlign = 'center';
	g.font = 'italic bold 60px sans-serif';
	g.fillText('CARBON CUB', 258, 391, 480);
	g.font = 'bold 43px sans-serif';
	g.fillText('CubCrafters', 760, 379, 455);

	const map = new CanvasTexture(canvas);
	map.colorSpace = SRGBColorSpace;
	map.anisotropy = 4;
	const paint = new MeshPhongMaterial({
		map,
		transparent: true,
		depthWrite: false,
		side: DoubleSide,
		polygonOffset: true,
		polygonOffsetFactor: -1,
		polygonOffsetUnits: -2
	});
	paint.forceSinglePass = true;
	const points: number[] = [],
		uv: number[] = [],
		indices: number[] = [];
	// Follow the taper at each frame station. Reverse U on the port side.
	for (const side of [-1, 1]) {
		function strip(rows: number[][], u = 0, v = 0.5, w = 1) {
			const first = points.length / 3;
			const start = rows[0][0],
				span = rows[rows.length - 1][0] - start;
			rows.forEach(([z, x, y, h], i) => {
				const t = (z - start) / span;
				const s = u + (side === 1 ? 1 - t : t) * w;
				const p = first + i * 2;
				points.push(side * x, y, z, side * x, y + h, z);
				uv.push(s, v, s, v + 0.5);
				if (i) indices.push(p - 2, p - 1, p, p, p - 1, p + 1);
			});
		}
		strip(
			stations
				.filter(([z]) => z >= -3.4 && z <= -1.65)
				.map(([z, w]) => [z, w + 0.003, 0.078 - 0.069 * (z + 3.4), 0.334])
		);
		strip(
			[
				[-4.29, 0.049, 0.845, 0.39],
				[-3.73, 0.049, 0.845, 0.39]
			],
			0,
			0,
			0.5
		);
		strip(
			[
				[1.72, 0.468, 0.038, 0.18],
				[2.08, 0.468, 0.038, 0.18]
			],
			0.5,
			0,
			0.5
		);
	}
	const geo = new BufferGeometry();
	geo.setAttribute('position', new Float32BufferAttribute(points, 3));
	geo.setAttribute('uv', new Float32BufferAttribute(uv, 2));
	geo.setIndex(indices);
	geo.computeVertexNormals();
	return {
		mesh: new Mesh(geo, paint),
		dispose() {
			geo.dispose();
			map.dispose();
			paint.dispose();
		}
	};
}
