import { ReactNode } from "react";
import { GridApi, ColumnDef, MosaicDataTableBodyCellContentRenderPlugin } from "../types/table-types";

export const HighlightRowPlugin = (props: {
    isRowHighlighted?: (row: any) => boolean;
}): MosaicDataTableBodyCellContentRenderPlugin => {

    return {
        scope: 'body-cell-content-render',
        renderBodyCellContent: ({headcell, row, rowId, gridApi, children}) => {
            const isRowHighlighted = props.isRowHighlighted?.(row);

            if (!isRowHighlighted) {
                return children;
            }
            
            return gridApi.memoStore.memoFunction(`highlight-row-${headcell.id}-${rowId}`, (children: ReactNode) => (
                <div className="MosaicDataTable-docked MosaicDataTable-highlight"> {children} </div>
            ))(children);
         
        }
    }
}   
