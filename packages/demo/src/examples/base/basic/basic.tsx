'use client';

import { type ColumnDef, CustomBodyCellContentRenderPlugin, MosaicDataTable, PaddingPlugin, useGridPlugins, usePluginWithParams } from 'mosaic-data-table';
import 'mosaic-data-table/styles.css';

const headCells: ColumnDef[] = [
    { id: 'id', header: 'ID', width: 80, cell: (row) => row.id },
    { id: 'name', header: 'Name', cell: (row) => row.name },
];

const items = [
    { id: 1, name: 'John Doe' },
    { id: 2, name: 'Jane Doe' },
];

export const BasicTable = () => {

    const gridPlugins = useGridPlugins(
        // process the headcell 'cell' function
        CustomBodyCellContentRenderPlugin,

        // add padding to the table cells
        usePluginWithParams(PaddingPlugin, {}),
    );

    return <MosaicDataTable caption="Basic table" plugins={gridPlugins} headCells={headCells} items={items} />;
};
