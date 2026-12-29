import { ReactNode } from "react";
import { GridApi, ColumnDef, MosaicDataTableHeadCellContentRenderPlugin, MosaicDataTableHeadRowCellPropsPlugin } from "../types/table-types";
import { useMosaicDataTableSlots } from "../components/grid-context";
import type { SortLabelSlotProps } from "../types/slot-types";

export type Order = 'asc' | 'desc'

export const ColumnSortPlugin = (props: {
    order: Order,
    orderBy: string|null,
    onSort: (sortBy: string, sortOrder: Order) => void}): MosaicDataTableHeadCellContentRenderPlugin & MosaicDataTableHeadRowCellPropsPlugin => {

    const createSortHandler = (property: string) => {
        const isAsc = props.orderBy === property && props.order === 'asc'
        props.onSort?.(property, isAsc ? 'desc' : 'asc')
    }

    return {
        scope: ['head-cell-content-render', 'head-row-cell-props'] as const,
        getHeadRowCellProps: ({columnDef, caller}) => {
            if (caller != 'mosaic-data-table' || !columnDef.hasSort || props.orderBy !== columnDef.id) {
                return null;
            }
            return { 'aria-sort': props.order === 'desc' ? 'descending' : 'ascending' };
        },
        renderHeadCellContent: ({headcell, caller, children}): ReactNode => { 

            if(caller != 'mosaic-data-table'){
                return children;
            }

            if (headcell.hasSort == true) {
                return (<SortLabel
                    active={props.orderBy === headcell.id}
                    direction={props.orderBy === headcell.id ? props.order : 'asc'}
                    onClick={() => createSortHandler(headcell.id as string)}
                >
                    {children}
                </SortLabel>)
            }
            return children;
        }
    }
}

const SortLabel = (props: SortLabelSlotProps) => {
    const { SortLabel } = useMosaicDataTableSlots();
    return <SortLabel {...props} />;
}
