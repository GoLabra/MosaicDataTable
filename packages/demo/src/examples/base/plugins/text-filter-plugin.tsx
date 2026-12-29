import { Filter, FilterRowStore, MosaicDataTableHeadCellContentRenderPlugin, MosaicDataTableHeadExtraRowEndPlugin, MosaicDataTableHeadRow, useRowFilter } from 'mosaic-data-table';

const FILTER_ROW = 'text-filter-row';

// A filter row without a UI kit: the store comes from the grid, the inputs are ours
export const TextFilterPlugin = (props: {
    store: FilterRowStore;
    columns: readonly string[];
    onChange: (filter: Filter) => void;
}): MosaicDataTableHeadExtraRowEndPlugin & MosaicDataTableHeadCellContentRenderPlugin => ({
    scope: ['head-extra-row-end', 'head-cell-content-render'] as const,
    getHeadExtraRowEnd: ({ columns, gridApi }) => (
        <MosaicDataTableHeadRow key={FILTER_ROW} headCells={columns} gridApi={{ current: gridApi }} caller={FILTER_ROW} />
    ),
    renderHeadCellContent: ({ headcell, caller, children }) => caller === FILTER_ROW && props.columns.includes(headcell.id)
        ? <FilterInput id={headcell.id} store={props.store} onChange={props.onChange} />
        : children,
});

const FilterInput = ({ id, store, onChange }: { id: string; store: FilterRowStore; onChange: (filter: Filter) => void }) => {

    const filter = useRowFilter<string>(store, id);

    return (
        <input
            type="search"
            aria-label={`Filter by ${id}`}
            placeholder="Filter…"
            value={filter?.value ?? ''}
            style={{ width: 'calc(100% - 16px)', margin: 8, boxSizing: 'border-box' }}
            onChange={(event) => {
                if (event.target.value) {
                    store.setFilter(id, { operator: 'contains', value: event.target.value });
                } else {
                    store.clear(id);
                }
                onChange(store.getSnapshot());
            }}
        />
    );
};
