'use client';

import { ColumnSortPlugin, CustomBodyCellContentRenderPlugin, HighlightColumnPlugin, MosaicDataTable, type Order, PaddingPlugin, RowSelectionPlugin, useGridPlugins, usePluginWithParams } from 'mosaic-data-table';
import { type CSSProperties, useCallback, useState } from 'react';
import { data } from '@/examples/shared/data';
import { peopleColumns } from '../shared/people-columns';
import { useSelection } from '../shared/use-selection';
import { useSortedFiltered } from '../shared/use-sorted-filtered';

const headCells = peopleColumns.slice(0, 4);

// Set here on one table; on `:root` they would be for all of them. `Canvas` keeps them fit for light and dark.
const themes = {
    Default: {},
    Green: {
        '--mdt-primary': '#2e7d32',
        '--mdt-background': 'color-mix(in srgb, Canvas, #2e7d32 8%)',
    },
    Contrast: {
        '--mdt-color': 'CanvasText',
        '--mdt-divider': 'CanvasText',
        '--mdt-highlight': 'color-mix(in srgb, gold, transparent 60%)',
        '--mdt-row-hover': 'color-mix(in srgb, Canvas, gold 30%)',
    },
} as Record<string, CSSProperties>;

export const ThemingTable = () => {

    const [theme, setTheme] = useState('Green');
    const { selected, rowSelectionStore, onSelectOne, onDeselectOne } = useSelection();
    const { rows, order, setOrder } = useSortedFiltered(data);

    const gridPlugins = useGridPlugins(
        CustomBodyCellContentRenderPlugin,
        usePluginWithParams(PaddingPlugin, {}),
        usePluginWithParams(ColumnSortPlugin, {
            order: order.order,
            orderBy: order.by,
            onSort: useCallback((by: string, order: Order) => setOrder({ by, order }), [setOrder]),
        }),
        usePluginWithParams(HighlightColumnPlugin, {}),
        usePluginWithParams(RowSelectionPlugin, {
            rowSelectionStore,
            onSelectOne,
            onDeselectOne,
        }),
    );

    return (
        <>
            <div className="demo-options">
                {Object.keys(themes).map((name) => (
                    <label key={name}>
                        <input type="radio" name="grid-theme" checked={name === theme} onChange={() => setTheme(name)} />
                        {name}
                    </label>
                ))}
            </div>
            <MosaicDataTable caption="Theming" plugins={gridPlugins} headCells={headCells} items={rows} style={themes[theme]} />
            <p>Selected ids: <output>{selected.join(', ') || 'none'}</output></p>
        </>
    );
};
