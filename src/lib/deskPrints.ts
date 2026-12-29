/** Placement -> section and media. Both IDs survive changes of locale, image URL or crop. */
export const deskPrints = {
	sailing: { target: 'hobbies-sailing', mediaId: 'sailing-photo' },
	cycling: { target: 'hobbies-cycling', mediaId: 'cycling-photo' },
	aviation: { target: 'hobbies-aviation', mediaId: 'aviation-photo' }
} as const;
