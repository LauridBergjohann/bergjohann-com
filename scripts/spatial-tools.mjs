import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

// Only the offline asset generators require a tools checkout.
export const spatialRoot = process.env.SPATIAL_ELEMENTS_ROOT
	? resolve(process.env.SPATIAL_ELEMENTS_ROOT)
	: fileURLToPath(new URL('../../spatial-elements/', import.meta.url));
export const tools = createRequire(resolve(spatialRoot, 'package.json'));
