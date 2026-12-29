import type { SxProps, TableBodyProps, TableCellProps, TableHeadProps, TableProps, TableRowProps, Theme } from '@mui/material';
import type * as Core from '../types/table-types';

// The plugins of the core, typed for what MUI's elements take: `sx` styles and MUI props
export interface MosaicDataTableBodyRenderPlugin extends Core.MosaicDataTableBodyRenderPlugin<TableBodyProps> {}
export interface MosaicDataTableHeadRowRenderPlugin extends Core.MosaicDataTableHeadRowRenderPlugin<SxProps<Theme>, TableRowProps> {}
export interface MosaicDataTableBodyRowRenderPlugin extends Core.MosaicDataTableBodyRowRenderPlugin<SxProps<Theme>, TableRowProps> {}
export interface MosaicDataTableHeadCellRenderPlugin extends Core.MosaicDataTableHeadCellRenderPlugin<SxProps<Theme>, TableCellProps> {}
export interface MosaicDataTableBodyCellRenderPlugin extends Core.MosaicDataTableBodyCellRenderPlugin<SxProps<Theme>, TableCellProps> {}
export interface MosaicDataTableHeadRowStylePlugin extends Core.MosaicDataTableHeadRowStylePlugin<SxProps<Theme>> {}
export interface MosaicDataTableBodyRowStylePlugin extends Core.MosaicDataTableBodyRowStylePlugin<SxProps<Theme>> {}
export interface MosaicDataTableHeadCellStylePlugin extends Core.MosaicDataTableHeadCellStylePlugin<SxProps<Theme>> {}
export interface MosaicDataTableBodyCellStylePlugin extends Core.MosaicDataTableBodyCellStylePlugin<SxProps<Theme>> {}
export interface MosaicDataTablePropsPlugin extends Core.MosaicDataTablePropsPlugin<TableProps> {}
export interface MosaicDataTableBodyPropsPlugin extends Core.MosaicDataTableBodyPropsPlugin<TableBodyProps> {}
export interface MosaicDataTableBodyRowPropsPlugin extends Core.MosaicDataTableBodyRowPropsPlugin<TableRowProps> {}
export interface MosaicDataTableBodyRowCellPropsPlugin extends Core.MosaicDataTableBodyRowCellPropsPlugin<TableCellProps> {}
export interface MosaicDataTableHeadPropsPlugin extends Core.MosaicDataTableHeadPropsPlugin<TableHeadProps> {}
export interface MosaicDataTableHeadRowPropsPlugin extends Core.MosaicDataTableHeadRowPropsPlugin<TableRowProps> {}
export interface MosaicDataTableHeadRowCellPropsPlugin extends Core.MosaicDataTableHeadRowCellPropsPlugin<TableCellProps> {}
