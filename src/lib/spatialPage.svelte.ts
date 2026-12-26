import { untrack } from 'svelte';

// Kit can replace the props of the outgoing page with its parent layout's
// data while the stage is still rendering the final frame. Retain the last
// complete page, but keep accepting updates on the same route (e.g. model IDs).
export function spatialPage<T>(read: () => T, required: keyof T) {
	let current = $state.raw(untrack(read));
	$effect.pre(() => {
		const next = read();
		if (next?.[required] !== undefined) current = next;
	});
	return () => current;
}
