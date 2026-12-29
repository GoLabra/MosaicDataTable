'use client';

import { AbsoluteHeightContainer, ColumnsFillRowSpacePlugin, ColumnSortPlugin, createFilterRowStore, createRowDetailStore, CustomBodyCellContentRenderPlugin, EmptyDataPlugin, HighlightColumnPlugin, MosaicDataTable, type Order, PaddingPlugin, PinnedColumnsPlugin, RowDetailPlugin, RowSelectionPlugin, SummaryRowPlugin, useGridPlugins, usePluginWithParams } from 'mosaic-data-table';
import { useCallback, useMemo, useState } from 'react';
import { data } from '@/examples/shared/data';
import { DeleteActionPlugin } from '../plugins/delete-action-plugin';
import { TextFilterPlugin } from '../plugins/text-filter-plugin';
import { peopleColumns } from '../shared/people-columns';
import { useSelection } from '../shared/use-selection';
import { useSortedFiltered } from '../shared/use-sorted-filtered';

export const FullTable = () => {

    const [items, setItems] = useState<any[]>(data);
    const { selected, rowSelectionStore, onSelectOne, onDeselectOne } = useSelection();
    const { rows, order, setOrder, setFilter } = useSortedFiltered(items);

    const gridPlugins = useGridPlugins(
        // process the headcell 'cell' function
        CustomBodyCellContentRenderPlugin,

        usePluginWithParams(SummaryRowPlugin, {
            key: 'totals',
            summaryColumns: useMemo(() => ({
                name: <strong>Total</strong>,
                tokens: <strong>{rows.reduce((total, row) => total + Number(row.tokens), 0)}</strong>,
            }), [rows]),
        }),

        usePluginWithParams(PaddingPlugin, {}),

        // a plugin of this demo: the filter store comes from the grid, the inputs don't
        usePluginWithParams(TextFilterPlugin, {
            store: useMemo(() => createFilterRowStore(), []),
            columns: useMemo(() => ['name', 'email', 'city'], []),
            onChange: setFilter,
        }),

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

        usePluginWithParams(RowDetailPlugin, {
            rowDetailStore: useMemo(() => createRowDetailStore(), []),
            getExpansionNode: useCallback((row: any) => (
                <AbsoluteHeightContainer enableAnimation style={{ padding: 40 }}>Hello {row.name}</AbsoluteHeightContainer>
            ), []),
        }),

        // push the actions to the right edge
        ColumnsFillRowSpacePlugin,

        // a plugin of this demo
        usePluginWithParams(DeleteActionPlugin, {
            onDelete: useCallback((row: any) => {
                setItems((items) => items.filter((item) => item !== row));
                onDeselectOne(row.id);
            }, [onDeselectOne]),
        }),

        usePluginWithParams(PinnedColumnsPlugin, {}),
        usePluginWithParams(EmptyDataPlugin, { content: 'Nothing here' }),
    );

    return (
        <>
            <MosaicDataTable
                caption="People" // not visible. used for accessibility
                plugins={gridPlugins}
                headCells={peopleColumns}
                items={rows}
            />
            <p>Selected ids: <output>{selected.join(', ') || 'none'}</output></p>
        </>
    );
};
