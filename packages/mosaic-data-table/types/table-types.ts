import type { ComponentPropsWithoutRef, CSSProperties, HTMLAttributes, MutableRefObject, ReactElement, ReactNode } from 'react'
import type { MemoStore } from '../util/MemoStore'
import type { Breakpoint, Breakpoints } from '../util/breakpoints'
import type { GetRowId } from '../util/row-ids'
import type { MosaicDataTableSlots } from './slot-types'

/**
 * Style given by a plugin to a row or a cell. The core applies it as an inline `style`;
 * `mosaic-data-table/mui` applies it as `sx` and types its plugins accordingly.
 */
export type GridStyle = CSSProperties;

export type TableElementProps = ComponentPropsWithoutRef<'table'>;
export type SectionElementProps = ComponentPropsWithoutRef<'tbody'>;
export type RowElementProps = ComponentPropsWithoutRef<'tr'>;
export type CellElementProps = ComponentPropsWithoutRef<'td'>;

export type Listener = () => void;

export interface Pagination {
    page: number
    rowsPerPage: number
    count: number
}

export interface MosaicDataTableProps<T = any> extends HTMLAttributes<HTMLDivElement> {
    caption?: string;
    items: T[] | null;
    headCells: ColumnDef<T>[];
    plugins?: MosaicDataTablePlugin[];
    /**
     * Tells the rows apart, when they have no `id` field or it isn't the right one. Optional: without either,
     * the rows are followed by reference.
     */
    getRowId?: GetRowId<T>;
    /** Replaces the elements and controls the grid is made of. Keep the object's identity stable. */
    slots?: Partial<MosaicDataTableSlots>;
    /** Resolves the breakpoints used by responsive pins. Keep the object's identity stable. */
    breakpoints?: Breakpoints;
}

export interface EnhancedTableProps<T = any> {
    headCells: ColumnDef<T>[]
    gridApi: MutableRefObject<GridApi>;
    caller: string;
    sx?: GridStyle
}

export interface PinProps {
    pin: 'left' | 'right' | boolean
    responsiveBreakpoint?: Breakpoint;
    direction?: 'up' | 'down'
}

export interface ColumnDef<T = any> {
    id: string,
    header: string | (() => string | ReactNode),
    width?: number
    /** @default true */
    visible?: boolean;

    //plugin needed
    highlight?: boolean;
    cell?: (row: T) => ReactNode;
    pin?: PinProps | PinProps["pin"];
    hasSort?: boolean;
}

export interface Action<T = any> {
    id: string
    render: (item: T) => ReactNode,
    isVisible?: (item: T) => boolean,
}

export interface MosaicDataTablePlugin {
    scope: string | ReadonlyArray<string>;
    onInit?: (gridApi: GridApi) => void;
    displayName?: string;
}

// A scope array that should include T. TypeScript cannot enforce "contains T at any
// position" for tuples, so this documents intent; filterGridPlugins checks it at runtime.
type ArrayWithRequired<T extends string> = readonly (T | string)[];

export interface MosaicDataTableGridColumnsPlugin extends MosaicDataTablePlugin {
    scope: 'grid-columns' | ArrayWithRequired<'grid-columns'>;
    getColumns?: (props: {headCells: Array<ColumnDef<any>>, memoStore: MemoStore}) => Array<ColumnDef<any>>;
}

export interface MosaicDataTableBodyRenderPlugin<Props = SectionElementProps> extends MosaicDataTablePlugin {
    scope: 'body-render' | ArrayWithRequired<'body-render'>;
    renderBody: (props: {headCells: Array<ColumnDef<any>>, rows: any[] | null, gridApi: GridApi, props: Props, children?: ReactNode}) => ReactElement | null;
}

export interface MosaicDataTableHeadRowRenderPlugin<Style = GridStyle, Props = RowElementProps> extends MosaicDataTablePlugin {
    scope: 'head-row-render' | ArrayWithRequired<'head-row-render'>;
    renderHeadRow?: (props: {gridApi: GridApi, caller: string, props: Props, sx: Style, children?: ReactNode}) => ReactElement | null;
}

export interface MosaicDataTableBodyRowRenderPlugin<Style = GridStyle, Props = RowElementProps> extends MosaicDataTablePlugin {
    scope: 'body-row-render' | ArrayWithRequired<'body-row-render'>;
    renderBodyRow?: (props: {row: any, rowId: string, gridApi: GridApi, props: Props, sx: Style, children?: ReactNode}) => ReactElement | null;
}

export interface MosaicDataTableHeadCellRenderPlugin<Style = GridStyle, Props = CellElementProps> extends MosaicDataTablePlugin {
    scope: 'head-cell-render' | ArrayWithRequired<'head-cell-render'>;
    renderHeadCell?: (props: {headcell: ColumnDef<any>, gridApi: GridApi, caller: string, props: Props, sx: Style, children?: ReactNode, cellProps?: Props}) => ReactElement | null;
}

export interface MosaicDataTableBodyCellRenderPlugin<Style = GridStyle, Props = CellElementProps> extends MosaicDataTablePlugin {
    scope: 'body-cell-render' | ArrayWithRequired<'body-cell-render'>;
    renderBodyCell?: (props: {headcell: ColumnDef<any>, row: any, rowId: string, gridApi: GridApi, props: Props, sx: Style, children?: ReactNode, cellProps?: Props}) => ReactElement | null;
}

export interface MosaicDataTableHeadCellContentRenderPlugin extends MosaicDataTablePlugin {
    scope: 'head-cell-content-render' | ArrayWithRequired<'head-cell-content-render'>;
    renderHeadCellContentColumnScope?: string | Array<string>;
    renderHeadCellContent: (props: {headcell: ColumnDef<any>, gridApi: GridApi, caller: string, children?: ReactNode}) => ReactNode;
}

export interface MosaicDataTableBodyCellContentRenderPlugin extends MosaicDataTablePlugin {
    scope: 'body-cell-content-render' | ArrayWithRequired<'body-cell-content-render'>; 
    renderBodyCellContentColumnScope?: string | Array<string>;
    renderBodyCellContent?: (props: {headcell: ColumnDef<any>, row: any, rowId: string, gridApi: GridApi, children?: ReactNode}) => ReactNode;
}

export interface MosaicDataTableHeadRowStylePlugin<Style = GridStyle> extends MosaicDataTablePlugin {
    scope: 'head-row-style' | ArrayWithRequired<'head-row-style'>;
    getHeadRowStyle?: (props: {gridApi: GridApi, caller: string}) => Style;
}

export interface MosaicDataTableBodyRowStylePlugin<Style = GridStyle> extends MosaicDataTablePlugin {
    scope: 'body-row-style' | ArrayWithRequired<'body-row-style'>;
    getBodyRowStyle?: (props: {row: any, gridApi: GridApi}) => Style;
}

export interface MosaicDataTableHeadCellStylePlugin<Style = GridStyle> extends MosaicDataTablePlugin {
    scope: 'head-cell-style' | ArrayWithRequired<'head-cell-style'>;
    getHeadCellStyle?: (props: {headcell: ColumnDef<any>, gridApi: GridApi, caller: string}) => Style;
}

export interface MosaicDataTableBodyCellStylePlugin<Style = GridStyle> extends MosaicDataTablePlugin {
    scope: 'body-cell-style' | ArrayWithRequired<'body-cell-style'>;
    getBodyCellStyle?: (props: {headcell: ColumnDef<any>, row: any, gridApi: GridApi}) => Style;
}

export interface MosaicDataTableHeadExtraRowStartPlugin extends MosaicDataTablePlugin {
    scope: 'head-extra-row-start' | ArrayWithRequired<'head-extra-row-start'>;
    getHeadExtraRowStart?: (props: {columns: Array<ColumnDef<any>>, gridApi: GridApi}) => ReactNode;
}

export interface MosaicDataTableHeadExtraRowEndPlugin extends MosaicDataTablePlugin {
    scope: 'head-extra-row-end' | ArrayWithRequired<'head-extra-row-end'>;
    getHeadExtraRowEnd?: (props: {columns: Array<ColumnDef<any>>, gridApi: GridApi}) => ReactNode;
}

export interface MosaicDataTableBodyExtraRowStartPlugin extends MosaicDataTablePlugin {
    scope: 'body-extra-row-start' | ArrayWithRequired<'body-extra-row-start'>;
    getBodyExtraRowStart?: (props: {columns: Array<ColumnDef<any>>, row: any, gridApi: GridApi}) => ReactNode;
}

export interface MosaicDataTableBodyExtraRowEndPlugin extends MosaicDataTablePlugin {
    scope: 'body-extra-row-end' | ArrayWithRequired<'body-extra-row-end'>;
    getBodyExtraRowEnd?: (props: {columns: Array<ColumnDef<any>>, row: any, gridApi: GridApi}) => ReactNode;
}



export interface MosaicDataTablePropsPlugin<Props = TableElementProps> extends MosaicDataTablePlugin {
    scope: 'table-props' | ArrayWithRequired<'table-props'>;
    getTableProps: (props: {gridApi: GridApi}) => Props | null | void;
}

export interface MosaicDataTableBodyPropsPlugin<Props = SectionElementProps> extends MosaicDataTablePlugin {
    scope: 'body-props' | ArrayWithRequired<'body-props'>;
     getBodyProps: (props: {gridApi: GridApi}) => Props | null | void;
}
export interface MosaicDataTableBodyRowPropsPlugin<Props = RowElementProps> extends MosaicDataTablePlugin {
    scope: 'body-row-props' | ArrayWithRequired<'body-row-props'>;
    getBodyRowProps: (props: {row: any, gridApi: GridApi}) => Props | null | void;
}
export interface MosaicDataTableBodyRowCellPropsPlugin<Props = CellElementProps> extends MosaicDataTablePlugin {
    scope: 'body-row-cell-props' | ArrayWithRequired<'body-row-cell-props'>;
    getBodyRowCellProps: (props: {columnDef: ColumnDef<any>, row: any, gridApi: GridApi}) => Props | null | void;
}

export interface MosaicDataTableHeadPropsPlugin<Props = SectionElementProps> extends MosaicDataTablePlugin {
    scope: 'head-props' | ArrayWithRequired<'head-props'>;
    getHeadProps: (props: {gridApi: GridApi}) => Props | null | void;
}
export interface MosaicDataTableHeadRowPropsPlugin<Props = RowElementProps> extends MosaicDataTablePlugin {
    scope: 'head-row-props' | ArrayWithRequired<'head-row-props'>;
    getHeadRowProps: (props: {gridApi: GridApi}) => Props | null | void;
}
export interface MosaicDataTableHeadRowCellPropsPlugin<Props = CellElementProps> extends MosaicDataTablePlugin {
    scope: 'head-row-cell-props' | ArrayWithRequired<'head-row-cell-props'>;
    getHeadRowCellProps: (props: {columnDef: ColumnDef<any>, gridApi: GridApi, caller: string}) => Props | null | void;
}

export interface GridApi {
    items: any[] | null;
    columns: ColumnDef<any>[];
    plugins: MosaicDataTablePlugin[]; 
    pluginMap: PluginMap;
    memoStore: MemoStore;
    /** The id a row states itself, from the table's `getRowId` or its `id` field */
    getRowId: (row: any) => string | number | undefined;
}

export type GetFunctionParams<T> = T extends (...args: [infer P]) => any ? P : never;


export type PluginMap = {
    gridColumns: MosaicDataTableGridColumnsPlugin[];
    bodyRender: MosaicDataTableBodyRenderPlugin[];
    headRowRender: MosaicDataTableHeadRowRenderPlugin[];
    bodyRowRender: MosaicDataTableBodyRowRenderPlugin[];
    headCellRender: MosaicDataTableHeadCellRenderPlugin[];
    bodyCellRender: MosaicDataTableBodyCellRenderPlugin[];
    headCellContentRender: MosaicDataTableHeadCellContentRenderPlugin[];
    bodyCellContentRender: MosaicDataTableBodyCellContentRenderPlugin[];
    headRowStyle: MosaicDataTableHeadRowStylePlugin[];
    bodyRowStyle: MosaicDataTableBodyRowStylePlugin[];
    headCellStyle: MosaicDataTableHeadCellStylePlugin[];
    bodyCellStyle: MosaicDataTableBodyCellStylePlugin[];
    headExtraRowStart: MosaicDataTableHeadExtraRowStartPlugin[];
    headExtraRowEnd: MosaicDataTableHeadExtraRowEndPlugin[];
    bodyExtraRowStart: MosaicDataTableBodyExtraRowStartPlugin[];
    bodyExtraRowEnd: MosaicDataTableBodyExtraRowEndPlugin[];
    tableProps: MosaicDataTablePropsPlugin[];
    bodyProps: MosaicDataTableBodyPropsPlugin[];
    bodyRowProps: MosaicDataTableBodyRowPropsPlugin[];
    bodyRowCellProps: MosaicDataTableBodyRowCellPropsPlugin[];
    headProps: MosaicDataTableHeadPropsPlugin[];
    headRowProps: MosaicDataTableHeadRowPropsPlugin[];
    headRowCellProps: MosaicDataTableHeadRowCellPropsPlugin[];
}