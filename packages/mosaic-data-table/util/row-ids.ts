export type GetRowId<T = any> = (row: T) => string | number | null | undefined;

const isId = (id: unknown): id is string | number => typeof id === 'number' || (typeof id === 'string' && id !== '');

/** The id a row states itself: from `getRowId` when there is one, else its `id` field */
export const getStatedRowId = (row: any, getRowId?: GetRowId): string | number | undefined => {
	const id = getRowId ? getRowId(row) : row?.id;
	return isId(id) ? id : undefined;
};

/**
 * Tells which row is which from one `items` to the next, so that a row keeps its elements (focus included)
 * when its data changes. Rows without an id are followed by reference; one that replaces another at the same
 * position is taken as its edited version.
 */
export class RowIds {

	private items: any[] = [];
	private ids: string[] = [];
	private created = 0;

	public resolve = (items: any[], getRowId?: GetRowId): string[] => {

		const idByRow = new Map<any, string>();
		this.items.forEach((row, index) => {
			if (!idByRow.has(row)) {
				idByRow.set(row, this.ids[index]);
			}
		});
		const present = new Set(items);

		const followRow = (row: any, index: number) => {
			const isReplacement = index < this.items.length && !present.has(this.items[index]);
			return idByRow.get(row) ?? (isReplacement ? this.ids[index] : `row-${this.created++}`);
		};

		const used = new Set<string>();
		const ids = items.map((row, index) => {
			const id = String(getStatedRowId(row, getRowId) ?? followRow(row, index));
			let unique = id;
			for (let copy = 1; used.has(unique); copy++) {
				unique = `${id}:${copy}`;
			}
			used.add(unique);
			return unique;
		});

		this.items = items;
		this.ids = ids;
		return ids;
	};
}
