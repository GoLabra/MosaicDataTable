import { ColumnDef, GridApi, MosaicDataTableBodyPropsPlugin, MosaicDataTableBodyRowCellPropsPlugin, MosaicDataTableBodyRowPropsPlugin, MosaicDataTableHeadPropsPlugin, MosaicDataTableHeadRowCellPropsPlugin, MosaicDataTableHeadRowPropsPlugin, MosaicDataTablePropsPlugin } from "../types/table-types"

// Methods run on the original object: an event or an element refuses any other `this`
const extend = <T extends object, D extends object>(target: T, data: D): T & D => new Proxy(target, {
    get: (target, key) => {
        if (key in data) {
            return data[key as keyof D];
        }
        const value = Reflect.get(target, key, target);
        return typeof value === 'function' ? value.bind(target) : value;
    },
    set: (target, key, value) => Reflect.set(target, key, value, target)
}) as T & D;

/** The event itself, with `data` readable on its `currentTarget` */
const withTargetData = <E extends HTMLElement, D extends object>(event: React.MouseEvent<E>, data: D) =>
    extend(event, { currentTarget: extend(event.currentTarget, data) });

export const EventsPlugin = ({
    tableOnClick,
    bodyOnClick,
    bodyRowOnClick,
    bodyRowCellOnClick,
    headOnClick,
    headRowOnClick,
    headRowCellOnClick
}: {
    tableOnClick?: (event: React.MouseEvent<HTMLTableElement>) => void,
    bodyOnClick?: (event: React.MouseEvent<HTMLTableSectionElement>) => void,
    bodyRowOnClick?: (event: React.MouseEvent<HTMLTableBodyRowElement>) => void,
    bodyRowCellOnClick?: (event: React.MouseEvent<HTMLTableBodyCellElement>) => void,
    headOnClick?: (event: React.MouseEvent<HTMLTableSectionElement>) => void,
    headRowOnClick?: (event: React.MouseEvent<HTMLTableRowElement>) => void,
    headRowCellOnClick?: (event: React.MouseEvent<HTMLTableHeadCellElement>) => void,
}): MosaicDataTablePropsPlugin
    & MosaicDataTableBodyPropsPlugin
    & MosaicDataTableBodyRowPropsPlugin
    & MosaicDataTableBodyRowCellPropsPlugin
    & MosaicDataTableHeadPropsPlugin
    & MosaicDataTableHeadRowPropsPlugin
    & MosaicDataTableHeadRowCellPropsPlugin => {
    return {
        scope: ['table-props', 'body-props', 'body-row-props', 'body-row-cell-props', 'head-props', 'head-row-props', 'head-row-cell-props'] as const,
        getTableProps: () => {
            return {
                onClick: (event: React.MouseEvent<HTMLTableElement>) => tableOnClick?.(event)
            };
        },
        getBodyProps: () => {
            return {
                onClick: (event: React.MouseEvent<HTMLTableSectionElement>) => bodyOnClick?.(event)
            }
        },
        getBodyRowProps: ({row}) => {
            return {
                onClick: (event: React.MouseEvent<HTMLTableRowElement>) => bodyRowOnClick?.(withTargetData(event, { row }))
            }
        },
        getBodyRowCellProps: ({columnDef, row, gridApi}) => {
            return {
                onClick: (event: React.MouseEvent<HTMLTableCellElement>) => bodyRowCellOnClick?.(withTargetData(event, { columnDef, row }))
            }
        },
        getHeadProps: ({gridApi}) => {
            return {
                onClick: (event: React.MouseEvent<HTMLTableSectionElement>) => headOnClick?.(event)
            }
        },
        getHeadRowProps: ({gridApi}) => {
            return {
                onClick: (event: React.MouseEvent<HTMLTableRowElement>) => headRowOnClick?.(event)
            }
        },
        getHeadRowCellProps: ({columnDef, gridApi}) => {
            return {
                onClick: (event: React.MouseEvent<HTMLTableCellElement>) => headRowCellOnClick?.(withTargetData(event, { columnDef }))
            }
        }
    }
}


export interface HTMLTableHeadCellElement extends HTMLTableCellElement {
    columnDef: ColumnDef<any>;
}

export interface HTMLTableBodyRowElement extends HTMLTableRowElement {
    row: any
}

export interface HTMLTableBodyCellElement extends HTMLTableCellElement {
    columnDef: ColumnDef<any>;
    row: any
}