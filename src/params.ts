import { defineParams } from '@sveltejs/kit/params';
import { isLocale } from './lib/i18n/locale.ts';

export const params = defineParams({
	workshop: (value) => (value === 'werkstatt' || value === 'workshop' ? value : undefined),
	making: (value) => (value === 'modellbau' || value === 'model-making' ? value : undefined),
	locale: (value) => (isLocale(value) ? value : undefined)
});
