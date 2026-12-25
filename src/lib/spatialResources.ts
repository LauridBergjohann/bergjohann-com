// A flying model must have the same cache key in both rooms so its decoded
// geometry (especially the camper) can be shared throughout the transition.
const extensions: Record<string, string[]> = {
	garage: ['KHR_materials_unlit', 'KHR_lights_punctual'],
	sailing: ['KHR_materials_specular'],
	cycling: ['KHR_materials_specular'],
	aviation: ['KHR_materials_specular'],
	ix: ['KHR_materials_specular', 'EXT_texture_webp'],
	joker: ['EXT_texture_webp'],
	office: ['EXT_texture_webp', 'KHR_lights_punctual', 'KHR_materials_specular'],
	interior: ['KHR_materials_unlit'],
	dusk: ['KHR_materials_unlit']
};
function model(folder: string, id: string, revision: string) {
	return {
		url: '/assets/' + folder + '/' + id + '.glb',
		format: 'glb' as const,
		revision,
		requirements: {
			decoders: ['draco'] as const,
			extensions: ['KHR_draco_mesh_compression', ...(extensions[id] ?? [])]
		}
	};
}
export const workshopResource = (id: string) => model('workshop', id, 'garage-7');
export const deskResource = (id: string) =>
	id === 'california' ? workshopResource(id) : model('home', id, 'desk-8');
