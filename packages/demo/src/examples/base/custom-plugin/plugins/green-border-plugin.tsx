import type { MosaicDataTableBodyCellContentRenderPlugin, MosaicDataTableHeadCellContentRenderPlugin } from 'mosaic-data-table';

const style = { border: '3px solid #2e7d32' };

// Wraps what the plugins before it have rendered. One plugin can work in several scopes: here, the header and the body.
export const GreenBorderPlugin: MosaicDataTableBodyCellContentRenderPlugin & MosaicDataTableHeadCellContentRenderPlugin = {
    scope: ['body-cell-content-render', 'head-cell-content-render'] as const,
    renderBodyCellContent: ({ children }) => <div style={style}>{children}</div>,
    renderHeadCellContent: ({ children }) => children ? <div style={style}>{children}</div> : null,
};
