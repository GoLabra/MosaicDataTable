import { ReactNode, useCallback, useMemo } from "react";
import { GridApi, ColumnDef, MosaicDataTableBodyRowStylePlugin, MosaicDataTableBodyRowPropsPlugin, GridStyle, RowElementProps } from "./types/table-types";
import React from "react";
import { useMosaicDataTableSlots, usePluginMap } from "./components/grid-context";
import { BodyCellPlugins, MosaicDataTableBodyRowCell } from "./MosaicDataTableBodyRowCell";


export function MosaicDataTableBodyRow<T>(props: {
    row: T | any;
    rowId: string;
    headCells: ColumnDef<T>[];
    gridApi: React.MutableRefObject<GridApi>;
}) {
    const { row, headCells } = props
    const { BodyRow } = useMosaicDataTableSlots();

    const pluginMap = usePluginMap();

    const getRowStyle = useMemo((): GridStyle => {
        return pluginMap.bodyRowStyle.reduce((acc: GridStyle, plugin: MosaicDataTableBodyRowStylePlugin) => {
            const rowStyle = plugin.getBodyRowStyle?.({ row, gridApi: props.gridApi.current });
            return {
                ...acc,
                ...rowStyle
            }
        }, {});
    }, [pluginMap.bodyRowStyle, row]);

    const bodyRowPropsPlugin = useMemo(() => {
        return pluginMap.bodyRowProps.reduce((acc: RowElementProps, plugin: MosaicDataTableBodyRowPropsPlugin) => {
            const bodyRowProps = plugin.getBodyRowProps({ row, gridApi: props.gridApi.current });
            return {
                ...acc,
                ...bodyRowProps
            }
        }, {});
    }, [pluginMap.bodyRowProps, row]);

    // Handed down instead of read by the cells, so that only a plugin about cells renders them again
    const cellPlugins = useMemo((): BodyCellPlugins => ({
        bodyCellContentRender: pluginMap.bodyCellContentRender,
        bodyCellRender: pluginMap.bodyCellRender,
        bodyCellStyle: pluginMap.bodyCellStyle,
        bodyRowCellProps: pluginMap.bodyRowCellProps,
    }), [pluginMap.bodyCellContentRender, pluginMap.bodyCellRender, pluginMap.bodyCellStyle, pluginMap.bodyRowCellProps]);

    // Memoize the children to prevent unnecessary re-creation
    const bodyCellsChildren = useMemo(() => (
        <>
            {headCells.map((h) => (
                <MosaicDataTableBodyRowCell
                    key={h.id}
                    row={row}
                    rowId={props.rowId}
                    headCell={h}
                    gridApi={props.gridApi}
                    plugins={cellPlugins}
                />
            ))}
        </>
    ), [headCells, row, props.rowId, props.gridApi, cellPlugins]);

    // Optimized getRow function with better memoization
    const getRow = useCallback((params: { children?: ReactNode }) => {
        // Check plugins first - most common case
        for (const plugin of pluginMap.bodyRowRender) {
            const bodyRow = plugin.renderBodyRow?.({ 
                row, 
                rowId: props.rowId,
                gridApi: props.gridApi.current, 
                props: bodyRowPropsPlugin, 
                sx: getRowStyle, 
                children: params.children 
            });
            if (bodyRow) {
                return bodyRow;
            }
        }

        // Default row rendering
        return (
            <BodyRow
                hover
                tabIndex={-1}
                sx={getRowStyle} 
                {...bodyRowPropsPlugin}
            >
                {params.children}
            </BodyRow>
        );
    }, [pluginMap.bodyRowRender, row, props.rowId, bodyRowPropsPlugin, getRowStyle, BodyRow]);

    // Memoize the final result to prevent unnecessary re-renders
    const rowElement = useMemo(() => 
        getRow({ children: bodyCellsChildren }), 
        [getRow, bodyCellsChildren]
    );

    return rowElement;
}