import { BoxProps, GlobalStyles, useTheme } from '@mui/material';
import { memo, PropsWithChildren, useMemo } from 'react';
import { MosaicDataTable as CoreMosaicDataTable } from '../MosaicDataTable';
import type { MosaicDataTableProps } from '../types/table-types';
import { muiSlots } from './slots';
import { cellContentStyles, getPaletteVariables } from './style';

type MosaicDataTableExtendedProps<T> = MosaicDataTableProps<T> & Omit<BoxProps, keyof MosaicDataTableProps<T>>;

const MosaicDataTableComponent = <T,>(props: PropsWithChildren<MosaicDataTableExtendedProps<T>>) => {

	const theme = useTheme();
	const slots = useMemo(() => ({ ...muiSlots, ...props.slots }), [props.slots]);
	const globalStyles = useMemo(() => ({ html: getPaletteVariables(theme), ...cellContentStyles }), [theme]);

	return (
		<>
			<GlobalStyles styles={globalStyles} />
			<CoreMosaicDataTable breakpoints={theme.breakpoints} {...props} slots={slots} />
		</>
	);
};

export const MosaicDataTable = memo(MosaicDataTableComponent) as typeof MosaicDataTableComponent;
