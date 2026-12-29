'use client';

import { type ColumnDef, CustomBodyCellContentRenderPlugin, MosaicDataTable, PaddingPlugin, useGridPlugins, usePluginWithParams } from 'mosaic-data-table';
import { useCallback, useMemo, useState } from 'react';
import { InlineEditPlugin } from './plugins/inline-edit-plugin';

const headCells: ColumnDef[] = [
    { id: 'id', header: 'ID', width: 80, cell: (row) => row.id },
    { id: 'name', header: 'Name', width: 300, cell: (row) => row.name },
    { id: 'city', header: 'City', cell: (row) => row.city },
];

export const InlineEditTable = () => {

    const [items, setItems] = useState<any[]>([
        { id: 1, name: 'John Doe', city: 'Washington DC' },
        { id: 2, name: 'Jane Doe', city: 'Vienna' },
        { id: 3, name: 'Max Mustermann', city: 'Bucharest' },
    ]);

    const gridPlugins = useGridPlugins(
        CustomBodyCellContentRenderPlugin,
        usePluginWithParams(PaddingPlugin, {}),
        usePluginWithParams(InlineEditPlugin, {
            columns: useMemo(() => ['name', 'city'], []),
            onChange: useCallback((row: any, columnId: string, value: string) => {
                setItems((items) => items.map((item) => item.id === row.id ? { ...item, [columnId]: value } : item));
            }, []),
        }),
    );

    return <MosaicDataTable caption="Inline edit" plugins={gridPlugins} headCells={headCells} items={items} />;
};
