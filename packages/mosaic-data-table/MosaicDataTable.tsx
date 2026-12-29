import { memo, PropsWithChildren, useEffect, useMemo, useRef } from "react";
import { defaultSlots } from "./components/default-slots";
import { GridContext, PluginMapContext } from "./components/grid-context";
import { useStableList } from "./hooks/useStable";
import { MosaicDataTableBody } from "./MosaicDataTableBody";
import { MosaicDataTableHead } from "./MosaicDataTableHead";
import { ColumnDef, GridApi, MosaicDataTableGridColumnsPlugin, MosaicDataTableProps, MosaicDataTablePropsPlugin, PluginMap, TableElementProps } from "./types/table-types";
import { defaultBreakpoints } from "./util/breakpoints";
import { getPluginMap } from "./util/filterGridPlugins";
import { MemoStore } from "./util/MemoStore";
import { getStatedRowId, RowIds } from "./util/row-ids";

const MosaicDataTableComponent = <T extends any,>(props: PropsWithChildren<MosaicDataTableProps<T>>) => {

	const { caption, items, headCells, plugins, children, getRowId, slots, breakpoints = defaultBreakpoints, ...rest } = props;

    const gridContext = useMemo(() => ({ slots: { ...defaultSlots, ...slots }, breakpoints }), [slots, breakpoints]);
    const { Root, Container, Table } = gridContext.slots;

    useEffect(() => {
        plugins?.forEach((plugin) => {
            plugin.onInit?.(gridApi.current);
        });
    }, [plugins]);

    const memoStore = useRef(new MemoStore());
    const stablePlugins = useStableList(plugins ?? []);
    const previousPluginMap = useRef<PluginMap | undefined>(undefined);
    const pluginMap = useMemo(() => getPluginMap(stablePlugins, previousPluginMap.current), [stablePlugins]);
    previousPluginMap.current = pluginMap;
    
    const columns = useMemo((): Array<ColumnDef<any>> => {

		const visibleHeadCells = headCells.filter((headCell) => headCell.visible ?? true);

        return pluginMap.gridColumns.reduce((acc: Array<ColumnDef<any>>, plugin: MosaicDataTableGridColumnsPlugin): Array<ColumnDef<any>> => {
            const cellContent = plugin.getColumns?.({ headCells: acc, memoStore: memoStore.current });
            return cellContent ?? [];
        }, visibleHeadCells);

    }, [pluginMap.gridColumns, headCells]);

    // Before the rows render, so it drops what the previous items left and not what these are about to store
    useMemo(() => memoStore.current.clear(), [items]);

    const rowIdsRef = useRef(new RowIds());
    const rowIds = useMemo(() => rowIdsRef.current.resolve(items ?? [], getRowId), [items, getRowId]);

    const gridApi = useRef<GridApi>({} as GridApi);
    gridApi.current.items = items;
    gridApi.current.columns = columns;
    gridApi.current.plugins = plugins || [];
    gridApi.current.pluginMap = pluginMap;
    gridApi.current.memoStore = memoStore.current;
    gridApi.current.getRowId = (row) => getStatedRowId(row, getRowId);

    const tableProps = useMemo(() => {

        return pluginMap.tableProps.reduce((acc: TableElementProps, plugin: MosaicDataTablePropsPlugin) => {
            const tableProps = plugin.getTableProps({gridApi:gridApi.current});
            return {
                ...acc,
                ...tableProps
            }
        }, {});

    }, [pluginMap.tableProps]);

    return (
        <GridContext.Provider value={gridContext}>
            <PluginMapContext.Provider value={pluginMap}>
                <Root {...rest} className={`MosaicDataTable-root ${rest.className || ''}`}>
                    <Container className="MosaicDataTable-container">
                        <Table aria-label={caption} {...tableProps}>
                            <caption>{caption}</caption>

                            <MosaicDataTableHead
                                headCells={columns}
                                gridApi={gridApi}
                            />

                            <MosaicDataTableBody
                                columns={columns}
                                gridApi={gridApi}
                                items={items}
                                rowIds={rowIds}
                            />
                        </Table>
                    </Container>
                </Root>
            </PluginMapContext.Provider>
        </GridContext.Provider>
    )
}

const MosaicDataTable = memo(MosaicDataTableComponent) as typeof MosaicDataTableComponent;

export { MosaicDataTable };
