'use client';

import { AbsoluteHeightContainer, type ColumnDef, createRowDetailStore, CustomBodyCellContentRenderPlugin, MosaicDataTable, type MosaicDataTableSlots, PaddingPlugin, RowDetailPlugin, RowSelectionPlugin, useGridPlugins, usePluginWithParams } from 'mosaic-data-table';
import { useCallback, useMemo } from 'react';
import { useSelection } from '../shared/use-selection';

const headCells: ColumnDef[] = [
    { id: 'id', header: 'ID', width: 80, cell: (row) => row.id },
    { id: 'name', header: 'Name', cell: (row) => row.name },
];

const items = [
    { id: 1, name: 'John Doe' },
    { id: 2, name: 'Jane Doe' },
    { id: 3, name: 'Max Mustermann' },
];

// What the plugins render their controls with. An integration with a UI kit is a set of these, `mosaic-data-table/mui` included.
const slots: Partial<MosaicDataTableSlots> = {
    Checkbox: ({ checked, onChange, 'aria-label': label }) => (
        <button type="button" role="switch" aria-checked={checked} aria-label={label} className="demo-switch" onClick={() => onChange(!checked)} />
    ),
    ExpandButton: ({ open, onClick }) => (
        <button type="button" aria-label="Row details" aria-expanded={open} onClick={onClick}>{open ? '−' : '+'}</button>
    ),
};

export const SlotsTable = () => {

    const { selected, rowSelectionStore, onSelectOne, onDeselectOne } = useSelection();

    const gridPlugins = useGridPlugins(
        CustomBodyCellContentRenderPlugin,
        usePluginWithParams(PaddingPlugin, {}),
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
    );

    return (
        <>
            <MosaicDataTable caption="Slots" plugins={gridPlugins} headCells={headCells} items={items} slots={slots} />
            <p>Selected ids: <output>{selected.join(', ') || 'none'}</output></p>
        </>
    );
};
