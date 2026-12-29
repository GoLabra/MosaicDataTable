import { ComponentsOverrides, ComponentsProps, ComponentsVariants } from '@mui/material'

// Everything in the core, except what the exports below replace with their MUI version
export * from '../index'

export { MosaicDataTable } from './MosaicDataTable'
export { useResponsiveHeadCellVisible } from './useResponsiveHeadCellVisible'
export { DockedDiv, MosaicDataTableCellRoot, MosaicDataTableHeadRowRoot, MosaicDataTableRoot, MosaicDataTableRowRoot } from './style'
export { muiSlots } from './slots'

// Plugins made of MUI controls
export * from './plugins/row-actions-plugin'
export * from './plugins/filter-row-plugin'

export type {
    MosaicDataTableBodyRenderPlugin,
    MosaicDataTableHeadRowRenderPlugin,
    MosaicDataTableBodyRowRenderPlugin,
    MosaicDataTableHeadCellRenderPlugin,
    MosaicDataTableBodyCellRenderPlugin,
    MosaicDataTableHeadRowStylePlugin,
    MosaicDataTableBodyRowStylePlugin,
    MosaicDataTableHeadCellStylePlugin,
    MosaicDataTableBodyCellStylePlugin,
    MosaicDataTablePropsPlugin,
    MosaicDataTableBodyPropsPlugin,
    MosaicDataTableBodyRowPropsPlugin,
    MosaicDataTableBodyRowCellPropsPlugin,
    MosaicDataTableHeadPropsPlugin,
    MosaicDataTableHeadRowPropsPlugin,
    MosaicDataTableHeadRowCellPropsPlugin,
} from './table-types'

// MUI THEME INTEGRATION
declare module '@mui/material/styles' {
    interface Components<Theme = unknown> {
        MosaicDataTable?: {
            defaultProps?: ComponentsProps['MuiTable'];
            styleOverrides?: ComponentsOverrides<Theme>['MuiTable'];
            variants?: ComponentsVariants<Theme>['MuiTable'];
        },
        MuiCardFooter?: {
            defaultProps?: ComponentsProps['MuiCardHeader'];
            styleOverrides?: ComponentsOverrides<Theme>['MuiCardHeader'];
            variants?: ComponentsVariants<Theme>['MuiCardHeader'];
        }
    }
}