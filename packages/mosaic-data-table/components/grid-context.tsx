import { createContext, useContext } from 'react';
import type { CellSlotProps, MosaicDataTableSlots, RowSlotProps } from '../types/slot-types';
import { type Breakpoints, defaultBreakpoints } from '../util/breakpoints';
import type { PluginMap } from '../types/table-types';
import { getPluginMap } from '../util/filterGridPlugins';
import { defaultSlots } from './default-slots';

interface GridContextValue {
	slots: MosaicDataTableSlots;
	breakpoints: Breakpoints;
}

export const GridContext = createContext<GridContextValue>({ slots: defaultSlots, breakpoints: defaultBreakpoints });

/** The plugins of the table being rendered, by scope. Apart from the slots, as they change more often. */
export const PluginMapContext = createContext<PluginMap>(getPluginMap(undefined));

export const usePluginMap = () => useContext(PluginMapContext);

/** The elements and controls of the table being rendered, for plugins that render their own rows or cells */
export const useMosaicDataTableSlots = () => useContext(GridContext).slots;

export const useMosaicDataTableBreakpoints = () => useContext(GridContext).breakpoints;

/** The rows and cells of the table being rendered, for plugins that replace them */
export const MosaicDataTableRowRoot = (props: RowSlotProps) => {
	const { BodyRow } = useMosaicDataTableSlots();
	return <BodyRow {...props} />;
};

export const MosaicDataTableHeadRowRoot = (props: RowSlotProps) => {
	const { HeadRow } = useMosaicDataTableSlots();
	return <HeadRow {...props} />;
};

export const MosaicDataTableCellRoot = (props: CellSlotProps) => {
	const { BodyCell } = useMosaicDataTableSlots();
	return <BodyCell {...props} />;
};
