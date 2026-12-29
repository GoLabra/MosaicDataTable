import React, { ReactNode, useMemo } from 'react'
import { useMosaicDataTableSlots, usePluginMap } from './components/grid-context'
import { CellElementProps, ColumnDef, GridApi, GridStyle, MosaicDataTableHeadCellContentRenderPlugin, MosaicDataTableHeadCellStylePlugin, MosaicDataTableHeadRowCellPropsPlugin } from './types/table-types'
import { filterGridPluginsByColumnScope } from './util/filterGridPlugins'

export const MosaicDataTableHeadCell = <T,>(props: {
	headCell: ColumnDef<T>;
	gridApi: React.MutableRefObject<GridApi>
	caller: string;
}) => {

	const { HeadCell } = useMosaicDataTableSlots();
	const pluginMap = usePluginMap();
	// A cell can depend on the other columns (ex: pinned offsets), so it is rebuilt when they change
	const columns = props.gridApi.current.columns

	const cellStyle = useMemo((): GridStyle => {
		return pluginMap.headCellStyle.reduce((acc: GridStyle, plugin: MosaicDataTableHeadCellStylePlugin) => {
			const cellStyle = plugin.getHeadCellStyle?.({ headcell: props.headCell, gridApi: props.gridApi.current, caller: props.caller });
			return {
				...acc,
				...cellStyle
			}
		}, {});
	}, [pluginMap.headCellStyle, props.headCell, props.caller]);

	const cellProps = useMemo(() => {
		return pluginMap.headRowCellProps.reduce((acc: CellElementProps, plugin: MosaicDataTableHeadRowCellPropsPlugin) => {
			const headRowCellProps = plugin.getHeadRowCellProps({ columnDef: props.headCell, gridApi: props.gridApi.current, caller: props.caller });
			return {
				...acc,
				...headRowCellProps
			}
		}, {});
	}, [pluginMap.headRowCellProps, props.headCell, props.caller]);

	const contentRenderPlugins = useMemo((): MosaicDataTableHeadCellContentRenderPlugin[] => {
		return filterGridPluginsByColumnScope<MosaicDataTableHeadCellContentRenderPlugin>(pluginMap.headCellContentRender, 'renderHeadCellContentColumnScope', props.headCell.id);
	}, [pluginMap.headCellContentRender, props.headCell.id]);

	const cellContent = useMemo(() => {
		const initialContent = props.caller == 'mosaic-data-table' ? typeof props.headCell.header === 'function' ? props.headCell.header() : props.headCell.header : '';
		const initialBoxContent = (<div className="MosaicDataTable-headcell-data">{initialContent}</div>)

		return contentRenderPlugins.reduce((acc: ReactNode | null, plugin: MosaicDataTableHeadCellContentRenderPlugin) => {
			const cellContent = plugin.renderHeadCellContent?.({ headcell: props.headCell, gridApi: props.gridApi.current, caller: props.caller, children: acc });
			return cellContent;
		}, initialBoxContent);

	}, [contentRenderPlugins, props.headCell, props.caller]);

	// Optimized getCell function with better memoization
	const getCell = useMemo(() => {
		// Check plugins first - most common case
		for (const plugin of pluginMap.headCellRender) {
			const cell = plugin.renderHeadCell?.({ 
				headcell: props.headCell, 
				gridApi: props.gridApi.current, 
				caller: props.caller, 
				props: cellProps, 
				sx: cellStyle, 
				children: cellContent 
			});
			if (cell) {
				return cell;
			}
		}

		// Default cell rendering
		return (
			<HeadCell
				key={props.headCell.id as string}
				align="left"
				sx={{
					minWidth: props.headCell.width,
					width: props.headCell.width,
					...cellStyle
				}}
				{...cellProps}
			>
				{cellContent}
			</HeadCell>
		);

	}, [pluginMap.headCellRender, props.headCell, props.caller, cellContent, cellProps, cellStyle, columns, HeadCell]);

	return getCell;
}
