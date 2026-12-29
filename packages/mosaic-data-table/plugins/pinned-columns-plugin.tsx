import { ReactNode, useCallback, useSyncExternalStore } from "react";
import { ColumnDef, Listener, MosaicDataTableBodyCellRenderPlugin, MosaicDataTableHeadCellRenderPlugin, PinProps } from "../types/table-types";
import { TableCellProps } from "@mui/material";
import { SxProps, Theme, useTheme } from "@mui/material/styles";
import { MosaicDataTableCellRoot } from "../style";
import { createPinnedColumnsStore, DEFAULT_PINNED_COLUMN_WIDTH, getPinMediaQuery, PinnedColumnsStore } from "../util/pinnedColumnsStore";

export const PinnedColumnsPlugin = (): MosaicDataTableBodyCellRenderPlugin & MosaicDataTableHeadCellRenderPlugin => {

	const store = createPinnedColumnsStore();

	return {
		scope: ['body-cell-render', 'head-cell-render'] as const,
		renderBodyCell: ({ headcell, gridApi, props, sx, children, cellProps }) => {

			if (!headcell.pin) {
				return null;
			}

			return (<PinnedCell
				store={store}
				headCell={headcell}
				headCells={gridApi.columns}
				props={props}
				sx={sx}
				children={children}
				cellProps={cellProps} />);
		},
		renderHeadCell: ({ headcell, gridApi, props, sx, children, cellProps }) => {

			if (!headcell.pin) {
				return null;
			}

			return (<PinnedCell
				store={store}
				headCell={headcell}
				headCells={gridApi.columns}
				props={props}
				sx={sx}
				children={children}
				cellProps={cellProps} />);
		}
	}
}

interface PinnedCellProps {
	store: PinnedColumnsStore,
	headCell: ColumnDef<any>,
	headCells: Array<ColumnDef<any>>
	props: TableCellProps
	sx: SxProps<Theme>
	children?: ReactNode
	cellProps?: TableCellProps
}
const PinnedCell = (props: PinnedCellProps) => {

	const pinnedStyle = usePinnedStyle(props.store, props.headCell, props.headCells);
	const width = props.headCell.width ?? DEFAULT_PINNED_COLUMN_WIDTH;

	return <MosaicDataTableCellRoot {...props.cellProps} sx={{
		...pinnedStyle,
		backgroundColor: 'var(--mui-palette-MosaicDataTable-background)',
		width,
		minWidth: width,

		...props.sx,
		...props.props
	}}>{props.children}</MosaicDataTableCellRoot>
}

const usePinnedStyle = (store: PinnedColumnsStore, column: ColumnDef<any>, columns: Array<ColumnDef<any>>) => {

	const { breakpoints } = useTheme();
	const query = getPinMediaQuery(column.pin, breakpoints);

	return useSyncExternalStore(
		useCallback((listener: Listener) => store.subscribe(listener, query), [store, query]),
		() => store.getLayout(columns, breakpoints).get(column.id),
		() => store.getServerLayout(columns, breakpoints).get(column.id)
	);
}

export const createResponsivePin = (pin: PinProps["pin"], responsiveBreakpoint: PinProps["responsiveBreakpoint"], direction?: PinProps["direction"]) => {
	return {
		pin,
		responsiveBreakpoint,
		direction
	}
}
