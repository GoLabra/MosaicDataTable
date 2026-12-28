import { darken, lighten, styled } from '@mui/material';
import { Box, TableCell, TableRow } from "@mui/material";
import { tableRowClasses } from '@mui/material';
import { BoxProps } from '@mui/material/Box';
import { TableRowProps } from '@mui/material/TableRow';
import { TableCellProps } from '@mui/material/TableCell';
import type { Theme } from '@mui/material/styles';
import type { StyledComponent } from '@emotion/styled';
import type { ElementType } from 'react';

// Explicit type: the inferred one references MUI internals that can't be named in the emitted .d.ts
type StyledRoot<Props> = StyledComponent<Props & { component?: ElementType; as?: ElementType; theme?: Theme }>;

export const MosaicDataTableRoot: StyledRoot<BoxProps> = styled(Box, {
	name: 'MosaicDataTable',
	slot: 'root',
})<BoxProps>(({ theme }) => ({
	position: 'relative',
	width: '100%',
	caption: {
		display: 'none'
	},
	backgroundColor: 'var(--mui-palette-MosaicDataTable-background)',
}));

export const MosaicDataTableRowRoot: StyledRoot<TableRowProps> = styled(TableRow, {
	name: 'MosaicDataTableRow',
	slot: 'root',
})<TableRowProps>(({ theme }) => ([
	{
		position: 'relative',
		borderBottomWidth: 0,
		backgroundColor: 'var(--mui-palette-MosaicDataTable-background)',

		[`&.${tableRowClasses.root}`]: {
			'td': {
				backgroundColor: 'var(--mui-palette-MosaicDataTable-background)',
			},
		},

		[`&.${tableRowClasses.hover}`]: {
			'&:hover': {
				backgroundColor: 'var(--mui-palette-MosaicDataTable-rowHover)',
				'td': {
					backgroundColor: 'var(--mui-palette-MosaicDataTable-rowHover)',
				}
			}
		},

		'&:not(:last-child)': {
			'> td': {
				borderBottomWidth: 1,
				borderBottomStyle: 'dashed',
				borderBottomColor: 'var(--mui-palette-divider)',
			}
		},


	},
]));

export const MosaicDataTableHeadRowRoot: StyledRoot<TableRowProps> = styled(TableRow, {
	name: 'MosaicDataTableHeadRow',
	slot: 'root',
})<TableRowProps>(({ theme }) => ({
	'> th': {
		borderBottomWidth: 1,
		borderBottomStyle: 'dashed',
		borderBottomColor: 'var(--mui-palette-divider)',
	}
}
));

export const MosaicDataTableCellRoot: StyledRoot<TableCellProps> = styled(TableCell, {
	name: 'MosaicDataTableCell',
	slot: 'root',
})<TableCellProps>(({ theme }) => {
	return {
		padding: 0,
		height: '100%',
		backgroundColor: 'var(--mui-palette-MosaicDataTable-background)',
		border: 0
	}
});

export const DockedDiv: StyledRoot<BoxProps> = styled(Box)<BoxProps>(({ theme }) => ({
	height: '100%',
	width: '100%',
	position: 'relative',
	display: 'flex',
	flexDirection: 'row',
	flexWrap: 'nowrap',
	alignContent: 'flex-start',
	justifyContent: 'flex-start',
	alignItems: 'center',
}));


declare module '@mui/material/styles' {
	interface Palette {
		MosaicDataTable: {
			background: string;
			highlight: string;
			rowHover: string;
		};
	}
	interface PaletteOptions {
		MosaicDataTable?: {
			background?: string;
			highlight?: string;
			rowHover?: string;
		};
	}
}