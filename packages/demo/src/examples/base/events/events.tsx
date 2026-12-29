'use client';

import { type ColumnDef, CustomBodyCellContentRenderPlugin, EventsPlugin, MosaicDataTable, PaddingPlugin, useGridPlugins, usePluginWithParams } from 'mosaic-data-table';
import { useMemo, useState } from 'react';

const headCells: ColumnDef[] = [
    { id: 'id', header: 'ID', width: 80, cell: (row) => row.id },
    { id: 'name', header: 'Name', cell: (row) => row.name },
];

const items = [
    { id: 1, name: 'John Doe' },
    { id: 2, name: 'Jane Doe' },
    { id: 3, name: 'Max Mustermann' },
];

export const EventsTable = () => {

    const [log, setLog] = useState<string[]>([]);

    const gridPlugins = useGridPlugins(
        CustomBodyCellContentRenderPlugin,
        usePluginWithParams(PaddingPlugin, {}),
        // The events bubble as in any page: from the cell to its row, and further. `stopPropagation` works too.
        usePluginWithParams(EventsPlugin, useMemo(() => {
            const add = (entry: string) => setLog((log) => [...log, entry].slice(-8));
            return {
                headRowCellOnClick: (event) => add(`header cell "${event.currentTarget.columnDef.id}"`),
                headRowOnClick: () => add('header row'),
                headOnClick: () => add('header'),
                bodyRowCellOnClick: (event) => add(`cell "${event.currentTarget.columnDef.id}" of ${event.currentTarget.row.name}`),
                bodyRowOnClick: (event) => add(`row of ${event.currentTarget.row.name}`),
                bodyOnClick: () => add('body'),
                tableOnClick: () => add('table'),
            } satisfies Parameters<typeof EventsPlugin>[0];
        }, [])),
    );

    return (
        <>
            <MosaicDataTable caption="Events" plugins={gridPlugins} headCells={headCells} items={items} />
            <p>Clicked: <output>{log.join(' → ') || 'nothing yet'}</output></p>
        </>
    );
};
