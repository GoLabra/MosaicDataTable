import { ReactNode } from "react";
import { GridApi, ColumnDef, MosaicDataTableBodyCellContentRenderPlugin, MosaicDataTableHeadCellContentRenderPlugin } from "../types/table-types";

export const HighlightColumnPlugin = (props: {
    isColumnHighlighted?: (headCellId: string) => boolean;
}): MosaicDataTableHeadCellContentRenderPlugin & MosaicDataTableBodyCellContentRenderPlugin => {

    return {
        scope: ['head-cell-content-render', 'body-cell-content-render'] as const,

        renderHeadCellContent: ({headcell, gridApi, caller, children}) => {

            if (!headcell.highlight && !props.isColumnHighlighted?.(headcell.id)) {
                return children;
            }

            return gridApi.memoStore.memoFunction(`highlight-column-head-${headcell.id}`, (children: ReactNode) => (
                <div className="MosaicDataTable-docked MosaicDataTable-highlight"> {children} </div>
            ))(children);
        },
        renderBodyCellContent: ({headcell, rowId, gridApi, children}) => {
            
            if (!headcell.highlight && !props.isColumnHighlighted?.(headcell.id)) {
                return children;
            }

            return gridApi.memoStore.memoFunction(`highlight-column-body-${headcell.id}-${rowId}`, (children: ReactNode) => (
                <div className="MosaicDataTable-docked MosaicDataTable-highlight"> {children} </div>
            ))(children);
        }
    }
}   
