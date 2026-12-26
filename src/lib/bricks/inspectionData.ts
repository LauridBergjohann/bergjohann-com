import type { SpatialInspectionDefinition, SpatialSectionView } from '@spatial-elements/sveltekit';

export interface InspectionRow {
	id: string;
	label: string;
	detail?: string;
	description?: string;
	quantity?: number;
	color?: { name: string; hex: string };
	brickLink?: { number: string; color: string };
	targetIds: string[];
	coverage?: string;
}
export interface ShowcaseInspection {
	id: string;
	title: string;
	anchor: string;
	view: SpatialSectionView;
	rows: InspectionRow[];
	definition: SpatialInspectionDefinition;
}

export type InspectionColumn = 'label' | 'detail' | 'quantity';
export type InspectionSort = { column: InspectionColumn; direction: 'ascending' | 'descending' };

export function nextInspectionSort(
	sort: InspectionSort | undefined,
	column: InspectionColumn
): InspectionSort | undefined {
	if (sort?.column !== column) return { column, direction: 'ascending' };
	if (sort.direction === 'ascending') return { column, direction: 'descending' };
}

const collator = new Intl.Collator('en', { numeric: true, sensitivity: 'base' });
export function sortInspectionRows(rows: InspectionRow[], sort?: InspectionSort) {
	if (!sort) return rows;
	const factor = sort.direction === 'ascending' ? 1 : -1;
	const detail = (row: InspectionRow) => row.color?.name ?? row.detail ?? row.description ?? '';
	return rows.slice().sort((a, b) => {
		if (sort.column === 'quantity') return factor * ((a.quantity ?? 1) - (b.quantity ?? 1));
		if (sort.column === 'detail') return factor * collator.compare(detail(a), detail(b));
		return factor * collator.compare(a.label, b.label);
	});
}
