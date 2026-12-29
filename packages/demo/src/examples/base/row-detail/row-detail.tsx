'use client';

import { AbsoluteHeightContainer, type ColumnDef, createRowDetailStore, CustomBodyCellContentRenderPlugin, MosaicDataTable, PaddingPlugin, RowDetailPlugin, useGridPlugins, usePluginWithParams } from 'mosaic-data-table';
import { useCallback, useMemo } from 'react';

const items = [
    { id: 1, name: 'John Doe' },
    { id: 2, name: 'Jane Doe' },
    { id: 3, name: 'Max Mustermann' },
];

// Whatever the details need to know besides the row
interface DetailParams {
    tab: string;
}

export const RowDetailTable = () => {

    const rowDetailStore = useMemo(() => createRowDetailStore<DetailParams>(), []);

    const headCells: ColumnDef[] = useMemo(() => [
        { id: 'id', header: 'ID', width: 80, cell: (row) => row.id },
        { id: 'name', header: 'Name', cell: (row) => row.name },
        // The store opens the details from anywhere, not only from the expander
        { id: 'toggle', header: '', width: 120, cell: (row) => <button type="button" onClick={() => rowDetailStore.toggle(row.id)}>Toggle</button> },
        // The params stay with the row until others replace them, also after it is closed
        { id: 'orders', header: '', width: 140, cell: (row) => <button type="button" onClick={() => rowDetailStore.setParams(row.id, { tab: 'orders' })}>Open orders</button> },
        { id: 'invoices', header: '', width: 140, cell: (row) => <button type="button" onClick={() => rowDetailStore.setParams(row.id, { tab: 'invoices' })}>Open invoices</button> },
    ], [rowDetailStore]);

    const gridPlugins = useGridPlugins(
        CustomBodyCellContentRenderPlugin,
        usePluginWithParams(PaddingPlugin, {}),
        usePluginWithParams(RowDetailPlugin, {
            rowDetailStore,
            getExpansionNode: useCallback((row: any, params: DetailParams | null) => (
                <AbsoluteHeightContainer enableAnimation style={{ padding: 40 }}>
                    Hello {row.name}! Params: <code>{params ? JSON.stringify(params) : 'none'}</code>
                </AbsoluteHeightContainer>
            ), []),
        }),
    );

    return <MosaicDataTable caption="Row details" plugins={gridPlugins} headCells={headCells} items={items} />;
};
