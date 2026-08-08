import { ReactNode, useCallback, useEffect, useMemo, useSyncExternalStore } from "react";
import { ColumnDef, Listener, MosaicDataTableBodyCellRenderPlugin, MosaicDataTableHeadCellRenderPlugin, PinProps } from "../types/table-types";
import { Breakpoint, TableCellProps } from "@mui/material";
import { SxProps, Theme, useTheme } from "@mui/material/styles";
import { MosaicDataTableCellRoot } from "../style";
import { createMediaQueryListManager, MatchesSnapshot } from "../util/createMediaQueryListManager";

// Fallback width used both for rendering and for sticky offset math when a pinned column has no width
const DEFAULT_PINNED_COLUMN_WIDTH = 40;

export const PinnedColumnsPlugin = (): MosaicDataTableBodyCellRenderPlugin & MosaicDataTableHeadCellRenderPlugin => {

	const mediaQueryStore = responsiveColumnStore();

	return {
		scope: ['body-cell-render', 'head-cell-render'] as const,
		renderBodyCell: ({ headcell, rowId, gridApi, props, sx, children, cellProps }) => {

			if (!headcell.pin) {
				return null;
			}

			return (<PinnedCell
				mediaQueryStore={mediaQueryStore}
				headCell={headcell}
				headCells={gridApi.columns}
				caller={'body-cell-render'}
				props={props}
				sx={sx}
				children={children}
				cellProps={cellProps} />);
		},
		renderHeadCell: ({ headcell, gridApi, caller, props, sx, children, cellProps }) => {

			if (!headcell.pin) {
				return null;
			}

			return (<PinnedCell
				mediaQueryStore={mediaQueryStore}
				headCell={headcell}
				headCells={gridApi.columns}
				caller={caller}
				props={props}
				sx={sx}
				children={children}
				cellProps={cellProps}
			/>);
		}
	}
}

interface PinnedCellProps {
	mediaQueryStore: ReturnType<typeof responsiveColumnStore>,
	headCell: ColumnDef<any>,
	headCells: Array<ColumnDef<any>>
	caller: string
	props: TableCellProps
	sx: SxProps<Theme>
	children?: ReactNode
	cellProps?: TableCellProps
}
const PinnedCell = (props: PinnedCellProps) => {

	const mediaStatus = useMediaQueryStore(props.mediaQueryStore, props.headCell, props.headCells.map(i => i.id));

	useEffect(() => {
		mediaStatus.registerForResponsiveChanges();
	}, [props.headCell]);

	const pinProps = mediaStatus.props ?? {};

	return <MosaicDataTableCellRoot key={props.headCell.id} {...props.cellProps} sx={{
		...pinProps,
		backgroundColor: 'var(--mui-palette-MosaicDataTable-background)',
		width: props.headCell.width ?? DEFAULT_PINNED_COLUMN_WIDTH,
		minWidth: props.headCell.width ?? DEFAULT_PINNED_COLUMN_WIDTH,

		...props.sx,
		...props.props
	}}>{props.children}</MosaicDataTableCellRoot>
}

export const createResponsivePin = (pin: PinProps["pin"], responsiveBreakpoint: PinProps["responsiveBreakpoint"], direction?: PinProps["direction"]) => {
	return {
		pin,
		responsiveBreakpoint,
		direction
	}
}


export type MatchesSnapshotMap = Map<string | number, boolean>

export type RegisteredColumn = {
	id: string;
	width: number;
	pin: PinProps | PinProps["pin"];
	mediaQuery?: string;
	mediaAlias?: Breakpoint | number;
}

export function useMediaQueryStore(store: ReturnType<typeof responsiveColumnStore>, column: ColumnDef<any>, columnOrder: string[]) {

	const breakpoints = useTheme().breakpoints;

	const responsivePin = useMemo(() => {
		if (
			column.pin &&
			typeof column.pin === 'object' &&
			'responsiveBreakpoint' in column.pin
		) {
			const breakpoint = column.pin.responsiveBreakpoint as Required<PinProps>["responsiveBreakpoint"];
			const direction = column.pin.direction;
			return {
				breakpoint,
				direction: direction ?? 'down'
			};
		}
		return undefined;
	}, [column]);

	const registeredColumn = useMemo(() => {
		const media = responsivePin ? breakpoints[responsivePin.direction](responsivePin.breakpoint) : undefined;
		return {
			id: column.id,
			width: column.width!,
			pin: column.pin!,
			mediaQuery: media,
			mediaAlias: responsivePin?.breakpoint
		};
	}, [column, responsivePin]);

	store.registerPinnedColumn(registeredColumn, columnOrder);

	const snapshot = useSyncExternalStore(
		(notify) => store.subscribe(column.id, notify),
		() => store.getSnapshot().get(column.id),
		() => store.getSnapshot().get(column.id)
	);

	const registerForResponsiveChanges = useCallback(() => {
		store.registerForResponsiveChanges(registeredColumn);
	}, [registeredColumn]);

	useEffect(() => {
		// Many PinnedCell instances share one column id (head cell + one per body row).
		// attach/detach reference-count the instances so the column registration is only
		// released when the LAST instance unmounts (a single row remount must not drop it).
		// attachInstance also re-registers after a StrictMode-style remount, where the
		// cleanup below has already removed the column and no render follows to restore it.
		store.attachInstance(registeredColumn, columnOrder);
		return () => {
			store.detachInstance(registeredColumn.id);
		}
	}, []);

	return useMemo(() => ({
		registerForResponsiveChanges,
		props: snapshot,
	}), [registerForResponsiveChanges, snapshot]);
}


export function responsiveColumnStore(initialQueries: string[] = []) {

	let pinnedColumns = new Map<string, RegisteredColumn>();
	let pinnedColumnsProps = new Map<string, {}>();
	let mediaAlias = new Map<string, Breakpoint | number>();
	const listenersByKey = new Map<string, Set<Listener>>();

	// Reference counting. A column id is shared by many PinnedCell instances (head cell +
	// one per body row), and a media query can be shared by several columns. The column
	// registration is released only when its last instance detaches, and the matchMedia
	// listener only when the last column using that query is removed.
	const instanceCountByColumnId = new Map<string, number>();
	const queryByColumnId = new Map<string, string>();
	const columnIdsByQuery = new Map<string, Set<string>>();

	const notifyAll = () => {
		for (const listeners of listenersByKey.values()) {
			listeners.forEach((l) => l());
		}
	};

	const notifyKey = (key: string) => {
		const listeners = listenersByKey.get(key);
		if (!listeners) {
			return;
		}
		listeners.forEach((l) => l());
	};

	const mgr = createMediaQueryListManager((snap) => {
		const snapshot = getAliasSnapshot(snap);
		processProps(snapshot);
		notifyAll();
	}, initialQueries);

	const getAliasSnapshot = (snap: MatchesSnapshot) => {
		const snapshot = new Map<string | number, boolean>();
		for (const mediaKey of Object.keys(snap)) {
			const media = snap[mediaKey];

			const alias = mediaAlias.get(mediaKey);
			if (!alias) {
				continue;
			}
			snapshot.set(alias, media);
		}
		return snapshot;
	}

	const processProps = (snap: MatchesSnapshotMap) => {
		const newPinnedColumnsProps = new Map<string, {}>();
		const allColumns = Array.from(pinnedColumns.values());
		pinnedColumns.forEach((column, id) => {
			newPinnedColumnsProps.set(id, getColumnProps(column, allColumns, snap));
		});
		pinnedColumnsProps = newPinnedColumnsProps;
	}

	const subscribe = (key: string, listener: () => void) => {
		let set = listenersByKey.get(key);
		if (!set) {
			set = new Set();
			listenersByKey.set(key, set);
		}
		set.add(listener);
		return () => {
			const s = listenersByKey.get(key);
			if (!s) {
				return;
			}
			s.delete(listener);
			if (s.size === 0) {
				listenersByKey.delete(key);
			}
		};
	};

	const getSnapshot = () => pinnedColumnsProps;

	const registerPinnedColumn = (column: RegisteredColumn, columnOrder: string[]) => {
		if (pinnedColumns.has(column.id)) {
			return;
		}

		pinnedColumns.set(column.id, column);
		updateColumnOrder(columnOrder);

		const snapshot = getAliasSnapshot(mgr.snapshot);
		processProps(snapshot);
	}

	const trackColumnQuery = (columnId: string, query: string) => {
		const previousQuery = queryByColumnId.get(columnId);
		if (previousQuery === query) {
			return;
		}

		if (previousQuery) {
			releaseColumnQuery(columnId, previousQuery);
		}

		queryByColumnId.set(columnId, query);
		let ids = columnIdsByQuery.get(query);
		if (!ids) {
			ids = new Set();
			columnIdsByQuery.set(query, ids);
		}
		ids.add(columnId);
	}

	const releaseColumnQuery = (columnId: string, query: string) => {
		const ids = columnIdsByQuery.get(query);
		if (!ids) {
			return;
		}

		ids.delete(columnId);
		if (ids.size === 0) {
			columnIdsByQuery.delete(query);
			// last column using this media query
			mgr.remove(query);
		}
	}

	const registerForResponsiveChanges = (column: RegisteredColumn) => {

		if (column.mediaQuery) {
			trackColumnQuery(column.id, column.mediaQuery);
			mediaAlias.set(column.mediaQuery, column.mediaAlias!);
			mgr.add(column.mediaQuery);
		}

		const snapshot = getAliasSnapshot(mgr.snapshot);
		processProps(snapshot);
		notifyKey(column.id);
	}

	const updateColumnOrder = (headCellsIds: string[]) => {

		if (pinnedColumns.size === 0 || headCellsIds.length === 0) {
			return;
		}

		const newOrderIds = headCellsIds.filter((id) => pinnedColumns.has(id));
		// Check if order actually changes
		const currentOrderIds = Array.from(pinnedColumns.keys());
		const isSameOrder =
			currentOrderIds.length === newOrderIds.length &&
			currentOrderIds.every((id, index) => id === newOrderIds[index]);

		if (isSameOrder) {
			return;
		}

		const reordered = new Map<string, RegisteredColumn>();
		for (const id of newOrderIds) {
			const col = pinnedColumns.get(id);
			if (col) {
				reordered.set(id, col);
			}
		}

		pinnedColumns = reordered;
	}

	const remove = (id: string) => {
		const column = pinnedColumns.get(id);
		if (column) {
			pinnedColumns.delete(id);

			const snapshot = getAliasSnapshot(mgr.snapshot);
			processProps(snapshot);
		}

		// release the media query tracked by registerForResponsiveChanges; the matchMedia
		// listener is only detached when no other column still uses the same query
		const query = queryByColumnId.get(id);
		if (!query) {
			return;
		}
		queryByColumnId.delete(id);
		releaseColumnQuery(id, query);
	}

	const attachInstance = (column: RegisteredColumn, columnOrder: string[]) => {
		instanceCountByColumnId.set(column.id, (instanceCountByColumnId.get(column.id) ?? 0) + 1);

		// no-op when the column is already registered (the common case, done during render);
		// restores the registration when a previous detach removed it (e.g. StrictMode remount)
		registerPinnedColumn(column, columnOrder);
	}

	const detachInstance = (id: string) => {
		const count = (instanceCountByColumnId.get(id) ?? 0) - 1;
		if (count > 0) {
			instanceCountByColumnId.set(id, count);
			return;
		}

		instanceCountByColumnId.delete(id);
		remove(id);
	}

	return {
		subscribe,
		getSnapshot,
		registerPinnedColumn,
		registerForResponsiveChanges,
		updateColumnOrder,
		attachInstance,
		detachInstance,
		remove,
		clear: mgr.clear,
		list: mgr.list,
		dispose: mgr.dispose,
	};
}


export const getColumnProps = (headCell: RegisteredColumn, headCells: RegisteredColumn[], snapshot: MatchesSnapshotMap) => {

	let leftOffset: number | undefined = undefined;
	let rightOffset: number | undefined = undefined;

	if (getPinnedStatus(snapshot, headCell.pin) === 'left' ||
		getPinnedStatus(snapshot, headCell.pin) === true) {

		const leftPins = headCells
			.filter(i => {
				const pin = getPinnedStatus(snapshot, i.pin);
				return pin === 'left' || pin === true
			});

		const beforePins = leftPins.slice(0, leftPins.findIndex(col => col.id === headCell.id));

		leftOffset = beforePins.reduce((acc, col) => acc + (col.width ?? DEFAULT_PINNED_COLUMN_WIDTH), 0);
	}

	if (getPinnedStatus(snapshot, headCell.pin) === 'right' ||
		getPinnedStatus(snapshot, headCell.pin) === true) {
		const rightPins = headCells
			.filter(i => {
				const pin = getPinnedStatus(snapshot, i.pin);
				return pin === 'right' || pin === true
			});

		const beforePins = rightPins.slice(rightPins.findIndex(col => col.id === headCell.id) + 1)
			.reverse();

		rightOffset = beforePins.reduce((acc, col) => acc + (col.width ?? DEFAULT_PINNED_COLUMN_WIDTH), 0);
	}

	const pinProps = (leftOffset != null || rightOffset != null) ? {
		position: 'sticky',
		zIndex: 1,
		left: leftOffset,
		right: rightOffset,
	} : {} as any;

	return pinProps;
}

export const isResponsivePin = (pin?: PinProps | PinProps["pin"]): pin is PinProps => {
	return pin != null && typeof pin === 'object' && 'responsiveBreakpoint' in pin;
}

export const getPinnedStatus = (snapshot: MatchesSnapshotMap, pin?: PinProps | PinProps["pin"]): 'left' | 'right' | boolean | undefined => {
	if (pin == null) {
		return undefined;
	}

	if (typeof pin === 'boolean' ||
		typeof pin === 'string'
	) {
		return pin;
	}

	if (pin.responsiveBreakpoint == null) {
		return undefined;
	}

	const isPinned = snapshot.get(pin.responsiveBreakpoint);
	if (isPinned) {
		return pin.pin;
	}

	return undefined;
}
