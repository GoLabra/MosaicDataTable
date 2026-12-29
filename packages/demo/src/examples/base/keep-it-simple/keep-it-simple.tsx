'use client';

import { AbsoluteHeightContainer, ColumnsFillRowSpacePlugin, ColumnSortPlugin, createFilterRowStore, createRowDetailStore, CustomBodyCellContentRenderPlugin, EmptyDataPlugin, HideHeaderPlugin, HighlightColumnPlugin, MosaicDataTable, type Order, PaddingPlugin, PinnedColumnsPlugin, RowDetailPlugin, RowSelectionPlugin, SkeletonLoadingPlugin, SummaryRowPlugin, useGridPlugins, usePluginWithParams } from 'mosaic-data-table';
import { useCallback, useMemo, useState } from 'react';
import { data as bigData } from '@/examples/shared/big-data';
import { data } from '@/examples/shared/data';
import { TextFilterPlugin } from '../plugins/text-filter-plugin';
import { peopleColumns } from '../shared/people-columns';
import { useSelection } from '../shared/use-selection';
import { useSortedFiltered } from '../shared/use-sorted-filtered';

const features = {
    filters: 'Filters',
    details: 'Row details',
    selection: 'Row selection',
    pinned: 'Pinned columns',
    highlight: 'Column highlight',
    summary: 'Summary row',
    hideHeader: 'Hide header',
    manyRows: 'Many rows',
    empty: 'Empty table',
    loading: 'Loading',
};
type Feature = keyof typeof features;

const noItems: any[] = [];

export const KeepItSimpleTable = () => {

    const [enabled, setEnabled] = useState<Partial<Record<Feature, boolean>>>({ pinned: true });
    const { rows, order, setOrder, setFilter } = useSortedFiltered(enabled.empty ? noItems : enabled.manyRows ? bigData : data);

    const { selected, rowSelectionStore, onSelectOne, onDeselectOne } = useSelection();

    const summary = usePluginWithParams(SummaryRowPlugin, {
        key: 'totals',
        summaryColumns: useMemo(() => ({
            name: <strong>Total</strong>,
            tokens: <strong>{rows.reduce((total, row) => total + Number(row.tokens), 0)}</strong>,
        }), [rows]),
    });
    const filters = usePluginWithParams(TextFilterPlugin, {
        store: useMemo(() => createFilterRowStore(), []),
        columns: useMemo(() => ['name', 'email', 'city'], []),
        onChange: setFilter,
    });
    const highlight = usePluginWithParams(HighlightColumnPlugin, {});
    const selection = usePluginWithParams(RowSelectionPlugin, {
        rowSelectionStore,
        onSelectOne,
        onDeselectOne,
    });
    const details = usePluginWithParams(RowDetailPlugin, {
        rowDetailStore: useMemo(() => createRowDetailStore(), []),
        getExpansionNode: useCallback((row: any) => (
            <AbsoluteHeightContainer enableAnimation style={{ padding: 40 }}>Hello {row.name}</AbsoluteHeightContainer>
        ), []),
    });
    const pinned = usePluginWithParams(PinnedColumnsPlugin, {});

    // A feature that is off is a plugin that isn't there
    const gridPlugins = useGridPlugins(
        CustomBodyCellContentRenderPlugin,
        ...(enabled.summary ? [summary] : []),
        usePluginWithParams(PaddingPlugin, {}),
        ...(enabled.filters ? [filters] : []),
        usePluginWithParams(ColumnSortPlugin, {
            order: order.order,
            orderBy: order.by,
            onSort: useCallback((by: string, order: Order) => setOrder({ by, order }), [setOrder]),
        }),
        ...(enabled.highlight ? [highlight] : []),
        ...(enabled.selection ? [selection] : []),
        ...(enabled.details ? [details] : []),
        ColumnsFillRowSpacePlugin,
        ...(enabled.pinned ? [pinned] : []),
        ...(enabled.hideHeader ? [HideHeaderPlugin] : []),
        usePluginWithParams(SkeletonLoadingPlugin, { isLoading: enabled.loading ?? false, maxRowsWhenNotEmpty: 7 }),
        usePluginWithParams(EmptyDataPlugin, { content: 'Wow, such empty!' }),
    );

    return (
        <>
            <div className="demo-options">
                {Object.entries(features).map(([feature, label]) => (
                    <label key={feature}>
                        <input
                            type="checkbox"
                            checked={enabled[feature as Feature] ?? false}
                            onChange={(event) => setEnabled((enabled) => ({ ...enabled, [feature]: event.target.checked }))}
                        />
                        {label}
                    </label>
                ))}
            </div>

            <MosaicDataTable caption="People" plugins={gridPlugins} headCells={peopleColumns} items={rows} />
            {enabled.selection && <p>Selected ids: <output>{selected.join(', ') || 'none'}</output></p>}
        </>
    );
};
