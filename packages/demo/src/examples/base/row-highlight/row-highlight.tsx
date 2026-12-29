'use client';

import { type ColumnDef, CustomBodyCellContentRenderPlugin, HighlightRowPlugin, MosaicDataTable, PaddingPlugin, useGridPlugins, usePluginWithParams } from 'mosaic-data-table';
import { useCallback, useState } from 'react';

const headCells: ColumnDef[] = [
    { id: 'id', header: 'ID', width: 80, cell: (row) => row.id },
    { id: 'name', header: 'Name', cell: (row) => row.name },
];

const items = [
    { id: 1, name: 'John Doe' },
    { id: 2, name: 'Jane Doe' },
    { id: 3, name: 'Max Mustermann' },
];

export const RowHighlightTable = () => {

    const [highlightedId, setHighlightedId] = useState(1);

    const gridPlugins = useGridPlugins(
        CustomBodyCellContentRenderPlugin,
        usePluginWithParams(PaddingPlugin, {}),
        usePluginWithParams(HighlightRowPlugin, {
            isRowHighlighted: useCallback((row: any) => row.id === highlightedId, [highlightedId]),
        }),
    );

    return (
        <>
            <p><button type="button" onClick={() => setHighlightedId((id) => id % items.length + 1)}>Highlight the next row</button></p>
            <MosaicDataTable caption="Row highlight" plugins={gridPlugins} headCells={headCells} items={items} />
        </>
    );
};
