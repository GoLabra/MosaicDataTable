import type { MosaicDataTableBodyCellStylePlugin } from 'mosaic-data-table';

// Plain CSS properties, applied as the inline style of the cell
export const EvenRowPlugin: MosaicDataTableBodyCellStylePlugin = {
    scope: 'body-cell-style',
    getBodyCellStyle: ({ row }) => row.id % 2 === 0 ? { backgroundColor: 'color-mix(in srgb, #d32f2f, transparent 70%)' } : {},
};
