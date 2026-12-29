import React, { useCallback, useMemo } from "react";
import { useMosaicDataTableSlots, usePluginMap } from "./components/grid-context";
import { MosaicDataTableBodyRow } from "./MosaicDataTableBodyRow";
import { ColumnDef, GridApi, MosaicDataTableBodyPropsPlugin, SectionElementProps } from "./types/table-types";

interface MosaicDataTableBodyProps<T> {
    columns: ColumnDef<T>[];
    gridApi: React.MutableRefObject<GridApi>;
    items: T[] | null;
    rowIds: string[];
}

export function MosaicDataTableBody<T>(props: MosaicDataTableBodyProps<T>) {
    const { Body } = useMosaicDataTableSlots();
    const pluginMap = usePluginMap();

    const bodyProps = useMemo(() => {
        return pluginMap.bodyProps.reduce((acc: SectionElementProps, plugin: MosaicDataTableBodyPropsPlugin) => { 
            const bodyProps = plugin.getBodyProps({ gridApi: props.gridApi.current});
            return {
                ...acc,
                ...bodyProps
            }
        }, {});
    }, [pluginMap.bodyProps]);

    const getExtraRowsStart = useMemo(() => {
        return pluginMap.bodyExtraRowStart.map((plugin) => {
            const row = plugin.getBodyExtraRowStart?.({ columns: props.columns, row: props.items, gridApi: props.gridApi.current });
            return row;
        });
    }, [pluginMap.bodyExtraRowStart, props.items, props.columns]);

    const getExtraRowsEnd = useMemo(() => {
        return pluginMap.bodyExtraRowEnd.map((plugin) => {
            const row = plugin.getBodyExtraRowEnd?.({ columns: props.columns, row: props.items, gridApi: props.gridApi.current });
            return row;
        });
    }, [pluginMap.bodyExtraRowEnd, props.items, props.columns]);

    // Memoize the children to prevent unnecessary re-creation
    const bodyRowsChildren = useMemo(() => (
        <>
            {getExtraRowsStart}
            {(props.items ?? []).map((row, index) => {
                const rowKey = props.rowIds[index];
                return (
                    <MosaicDataTableBodyRow
                        key={rowKey}
                        row={row}
                        rowId={rowKey}
                        headCells={props.columns}
                        gridApi={props.gridApi}
                    />
                );
            })}
            {getExtraRowsEnd}
        </>
    ), [getExtraRowsStart, props.items, props.rowIds, props.columns, props.gridApi, getExtraRowsEnd]);

    // Optimized getTableBody function with better memoization
    const getTableBody = useCallback((params: { children?: React.ReactNode }) => {
        // Check plugins first - most common case
        for (const plugin of pluginMap.bodyRender) { 
            const body = plugin.renderBody?.({ 
                headCells: props.columns, 
                rows: props.items, 
                gridApi: props.gridApi.current, 
                props: bodyProps, 
                children: params.children 
            });
            if (body) {
                return body;
            }
        }

        // Default body rendering
        return (
            <Body {...bodyProps}>
                {params.children}
            </Body>
        );
    }, [pluginMap.bodyRender, props.columns, props.items, bodyProps, Body]);

    // Memoize the final result to prevent unnecessary re-renders
    const tableBodyElement = useMemo(() => 
        getTableBody({ children: bodyRowsChildren }), 
        [getTableBody, bodyRowsChildren]
    );

    return tableBodyElement;
}