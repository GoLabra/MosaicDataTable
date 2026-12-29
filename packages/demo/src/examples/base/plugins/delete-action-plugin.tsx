import { ColumnDef, MosaicDataTableBodyCellContentRenderPlugin, MosaicDataTableGridColumnsPlugin } from 'mosaic-data-table';

const actionsColumn: ColumnDef = { id: 'actions', header: '', width: 80, pin: 'right' };

// Row actions without a UI kit: a column of its own, rendering plain buttons
export const DeleteActionPlugin = (props: {
    onDelete: (row: any) => void;
}): MosaicDataTableGridColumnsPlugin & MosaicDataTableBodyCellContentRenderPlugin => ({
    scope: ['grid-columns', 'body-cell-content-render'] as const,
    getColumns: ({ headCells, memoStore }) =>
        memoStore.memoFunction('actions-column', (headCells: ColumnDef[]) => [...headCells, actionsColumn])(headCells),
    renderBodyCellContentColumnScope: actionsColumn.id,
    renderBodyCellContent: ({ row, children }) => row.sys_extra_row
        ? children
        : <button type="button" onClick={() => props.onDelete(row)}>Delete</button>,
});
