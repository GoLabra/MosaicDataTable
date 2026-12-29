import type { Breakpoints } from "@mui/material/styles";
import { ColumnDef, Listener, PinProps } from "../types/table-types";

// Fallback width used both for rendering and for sticky offset math when a pinned column has no width
export const DEFAULT_PINNED_COLUMN_WIDTH = 40;

export interface PinnedStyle {
	position: 'sticky';
	zIndex: number;
	left?: number;
	right?: number;
}

type PinnedLayout = Map<string, PinnedStyle>;

export const getPinMediaQuery = (pin: ColumnDef["pin"], breakpoints: Breakpoints): string | undefined => {
	if (typeof pin !== 'object' || pin.responsiveBreakpoint == null) {
		return undefined;
	}
	return breakpoints[pin.direction ?? 'down'](pin.responsiveBreakpoint).replace(/^@media\s*/i, '');
}

/**
 * Computes the sticky offsets once per columns array (not once per cell) and shares them
 * between all the pinned cells of a table.
 */
export function createPinnedColumnsStore() {

	const listeners = new Set<Listener>();
	const watchedQueries = new Map<string, { mediaQueryList: MediaQueryList, watchers: number }>();

	// Equal offsets always yield the same object, so a recalculation re-renders only the cells that moved
	const styles = new Map<string, PinnedStyle>();
	const getStyle = (left?: number, right?: number): PinnedStyle => {
		const key = `${left}|${right}`;
		let style = styles.get(key);
		if (!style) {
			style = { position: 'sticky', zIndex: 1, left, right };
			styles.set(key, style);
		}
		return style;
	};

	const computeLayout = (columns: ColumnDef[], breakpoints: Breakpoints, matches: (query: string) => boolean): PinnedLayout => {

		const getSide = ({ pin }: ColumnDef): PinProps["pin"] | undefined => {
			if (typeof pin !== 'object') {
				return pin;
			}
			const query = getPinMediaQuery(pin, breakpoints);
			return query && matches(query) ? pin.pin : undefined;
		};

		const pinned = columns
			.map((column) => ({ id: column.id, width: column.width ?? DEFAULT_PINNED_COLUMN_WIDTH, side: getSide(column) }))
			.filter(({ side }) => side);

		// `true` pins on both sides
		const leftOffsets = new Map<string, number>();
		let left = 0;
		for (const { id, width, side } of pinned) {
			if (side !== 'right') {
				leftOffsets.set(id, left);
				left += width;
			}
		}

		const rightOffsets = new Map<string, number>();
		let right = 0;
		for (const { id, width, side } of [...pinned].reverse()) {
			if (side !== 'left') {
				rightOffsets.set(id, right);
				right += width;
			}
		}

		return new Map(pinned.map(({ id }) => [id, getStyle(leftOffsets.get(id), rightOffsets.get(id))]));
	};

	// Remembers the last layout; all the cells of a table ask for the same columns array
	const createLayoutCache = (matches: (query: string) => boolean) => {
		let last: { columns: ColumnDef[], breakpoints: Breakpoints, layout: PinnedLayout } | undefined;
		return {
			get: (columns: ColumnDef[], breakpoints: Breakpoints) => {
				if (last?.columns !== columns || last.breakpoints !== breakpoints) {
					last = { columns, breakpoints, layout: computeLayout(columns, breakpoints, matches) };
				}
				return last.layout;
			},
			invalidate: () => {
				last = undefined;
			}
		};
	};

	const clientLayout = createLayoutCache((query) => window.matchMedia?.(query).matches ?? false);
	// No viewport on the server: responsive pins start unpinned, and hydration has to match that
	const serverLayout = createLayoutCache(() => false);

	const handleMediaChange = () => {
		clientLayout.invalidate();
		listeners.forEach((listener) => listener());
	};

	// The cells of a column share one matchMedia listener, released with the last of them
	const watchQuery = (query: string) => {
		const watched = watchedQueries.get(query);
		if (watched) {
			watched.watchers++;
			return;
		}

		const mediaQueryList = window.matchMedia?.(query);
		if (!mediaQueryList) {
			return;
		}
		watchedQueries.set(query, { mediaQueryList, watchers: 1 });
		mediaQueryList.addEventListener('change', handleMediaChange);
		// The viewport may have changed between render and subscription
		handleMediaChange();
	};

	const unwatchQuery = (query: string) => {
		const watched = watchedQueries.get(query);
		if (!watched || --watched.watchers > 0) {
			return;
		}
		watched.mediaQueryList.removeEventListener('change', handleMediaChange);
		watchedQueries.delete(query);
	};

	return {
		subscribe: (listener: Listener, query?: string) => {
			listeners.add(listener);
			if (query) {
				watchQuery(query);
			}
			return () => {
				listeners.delete(listener);
				if (query) {
					unwatchQuery(query);
				}
			};
		},
		getLayout: clientLayout.get,
		getServerLayout: serverLayout.get,
	};
}

export type PinnedColumnsStore = ReturnType<typeof createPinnedColumnsStore>;
