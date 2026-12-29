import { ReactNode } from "react";
import { GridApi, ColumnDef, MosaicDataTableBodyRenderPlugin, MosaicDataTableGridColumnsPlugin } from "../types/table-types";
import { useMosaicDataTableSlots } from "../components/grid-context";

export const SkeletonLoadingPlugin = ({
    isLoading,
    rowsWhenEmpty = 5,
    maxRowsWhenNotEmpty
}: {
    isLoading: boolean,
    rowsWhenEmpty?: number,
    maxRowsWhenNotEmpty?: number
}): MosaicDataTableBodyRenderPlugin & MosaicDataTableGridColumnsPlugin => {

    return {
        scope: ['body-render', 'grid-columns'] as const,
        getColumns: ({headCells, memoStore}) => {

            if (!isLoading) {
                return headCells;
            }

            return memoStore.memoFunction('skeleton-columns', (headCells: Array<ColumnDef<any>>) => {
                return headCells.map((headCell: ColumnDef) => ({
                    ...headCell,
                    pin: undefined
                }));
            })(headCells);
        },
        renderBody: ({headCells, rows}) => {

            if (!isLoading) {
                return null;
            }

			const rowsNumber = rows?.length ?? 0;
 
            return <SkeletonBody columns={headCells.length} rows={rowsNumber === 0 ? rowsWhenEmpty : Math.min(rowsNumber, maxRowsWhenNotEmpty ?? rowsNumber)} />
        }
    }
}


const SkeletonBody = (props: SkeletonRowsProps) => {
    const { Body } = useMosaicDataTableSlots();
    return <Body><SkeletonRows {...props} /></Body>;
}

interface SkeletonRowsProps {
    columns: number;
    rows: number;
    cellHeight?: number | null;
}
export const SkeletonRows = (props: SkeletonRowsProps) => {

    const { columns, rows, cellHeight } = props;
    const { PlainRow, BodyCell, Skeleton } = useMosaicDataTableSlots();

    return (
        Array.from({ length: rows }).map((_, rowIndex) => (
            <PlainRow key={`row-${rowIndex}`}>

                {Array.from({ length: columns }).map((_, cellIndex) => (
                    <BodyCell key={`cell-${rowIndex}-${cellIndex}`} sx={{
                        ...(!!cellHeight && { height: cellHeight })
                    }}>
                        <div className="MosaicDataTable-docked MosaicDataTable-skeleton-cell">
                            <Skeleton />
                        </div>
                    </BodyCell>
                ))
                }
            </PlainRow>
        ))
    )
}

/** @deprecated Use {@link SkeletonRows} instead (typo fixed). */
export const SkeleonRows = SkeletonRows;
