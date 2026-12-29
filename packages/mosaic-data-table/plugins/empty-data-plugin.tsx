import { ReactNode } from "react";
import { GridApi, ColumnDef, MosaicDataTableBodyRenderPlugin } from "../types/table-types";
import { useMosaicDataTableSlots } from "../components/grid-context";


export const EmptyDataPlugin = ({
    content = 'No data'
}: {
    content?: ReactNode
}): MosaicDataTableBodyRenderPlugin => {

    return {
        scope: 'body-render',
        renderBody: ({headCells, rows}) => {

			if(!rows){
				return null;
			}

            if (rows?.length) {
                return null;
            }

            return <EmptyBody columns={headCells.length} content={content} />
        }

    }
}

const EmptyBody = ({ columns, content }: { columns: number, content: ReactNode }) => {

    const { Body, PlainRow, BodyCell } = useMosaicDataTableSlots();

    return (
        <Body>
            <PlainRow>
                <BodyCell colSpan={columns} sx={{ padding: '16px' }}>
                    <div className="MosaicDataTable-empty">
                        <div className="MosaicDataTable-empty-content">{content}</div>
                    </div>
                </BodyCell>
            </PlainRow>
        </Body>
    );
}
