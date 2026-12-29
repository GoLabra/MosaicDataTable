import { ReactNode, useCallback, useSyncExternalStore } from "react";
import { CellElementProps, ColumnDef, GridStyle, Listener, MosaicDataTableBodyCellRenderPlugin, MosaicDataTableHeadCellRenderPlugin, PinProps } from "../types/table-types";
import { useMosaicDataTableBreakpoints, useMosaicDataTableSlots } from "../components/grid-context";
import type { CellSlotProps } from "../types/slot-types";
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
				isHead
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
	isHead?: boolean,
	store: PinnedColumnsStore,
	headCell: ColumnDef<any>,
	headCells: Array<ColumnDef<any>>
	props: CellElementProps
	sx: GridStyle
	children?: ReactNode
	cellProps?: CellElementProps
}
const PinnedCell = (props: PinnedCellProps) => {

	const pinnedStyle = usePinnedStyle(props.store, props.headCell, props.headCells);
	const width = props.headCell.width ?? DEFAULT_PINNED_COLUMN_WIDTH;

	const { HeadCell, BodyCell } = useMosaicDataTableSlots();
	const Cell = props.isHead ? HeadCell : BodyCell;

	// `sx` from the props plugins is merged, so it can't drop the sticky position
	const { sx: propsSx, ...cellProps }: CellSlotProps = { ...props.cellProps, ...props.props };

	return <Cell {...cellProps} sx={{
		...pinnedStyle,
		width,
		minWidth: width,

		...props.sx,
		...propsSx
	}}>{props.children}</Cell>
}

const usePinnedStyle = (store: PinnedColumnsStore, column: ColumnDef<any>, columns: Array<ColumnDef<any>>) => {

	const breakpoints = useMosaicDataTableBreakpoints();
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
