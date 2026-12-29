'use client';

import { type ColumnDef, CustomBodyCellContentRenderPlugin, MosaicDataTable, PaddingPlugin, useGridPlugins, usePluginWithParams } from 'mosaic-data-table';
import { EvenRowPlugin } from './plugins/even-row-plugin';
import { GreenBorderPlugin } from './plugins/green-border-plugin';

const headCells: ColumnDef[] = [
    { id: 'id', header: 'ID', width: 80, cell: (row) => row.id },
    { id: 'name', header: 'Name', cell: (row) => row.name },
];

const items = [
    { id: 1, name: 'John Doe' },
    { id: 2, name: 'Jane Doe' },
    { id: 3, name: 'Max Mustermann' },
];

export const CustomPluginTable = () => {

    const gridPlugins = useGridPlugins(
        CustomBodyCellContentRenderPlugin,
        usePluginWithParams(PaddingPlugin, {}),
        EvenRowPlugin,
        GreenBorderPlugin,
    );

    return <MosaicDataTable caption="Custom plugins" plugins={gridPlugins} headCells={headCells} items={items} />;
};
