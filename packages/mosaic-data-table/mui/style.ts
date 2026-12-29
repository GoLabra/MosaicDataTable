import { styled } from '@mui/material';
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
	// What the grid reads: the `--mdt-*` variables when set, else the MUI palette
	'--_mdt-background': 'var(--mdt-background, var(--mui-palette-MosaicDataTable-background))',
	'--_mdt-highlight': 'var(--mdt-highlight, var(--mui-palette-MosaicDataTable-highlight))',
	'--_mdt-row-hover': 'var(--mdt-row-hover, var(--mui-palette-MosaicDataTable-rowHover))',
	'--_mdt-extra-row': 'var(--mdt-extra-row, var(--mui-palette-MosaicDataTable-extraRow))',
	'--_mdt-divider': `var(--mdt-divider, ${(theme.vars ?? theme).palette.divider})`,
	position: 'relative',
	width: '100%',
	caption: {
		display: 'none'
	},
	backgroundColor: 'var(--_mdt-background)',
}));

export const MosaicDataTableRowRoot: StyledRoot<TableRowProps> = styled(TableRow, {
	name: 'MosaicDataTableRow',
	slot: 'root',
})<TableRowProps>(({ theme }) => ([
	{
		position: 'relative',
		borderBottomWidth: 0,
		backgroundColor: 'var(--_mdt-background)',

		[`&.${tableRowClasses.root}`]: {
			'td': {
				backgroundColor: 'var(--_mdt-background)',
			},
		},

		[`&.${tableRowClasses.hover}`]: {
			'&:hover': {
				backgroundColor: 'var(--_mdt-row-hover)',
				'td': {
					backgroundColor: 'var(--_mdt-row-hover)',
				}
			}
		},

		'&:not(:last-child)': {
			'> td': {
				borderBottomWidth: 1,
				borderBottomStyle: 'dashed',
				borderBottomColor: 'var(--_mdt-divider)',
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
		borderBottomColor: 'var(--_mdt-divider)',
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
		backgroundColor: 'var(--_mdt-background)',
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

/** Defaults of the grid's palette, overridden by `palette.MosaicDataTable` of a theme with CSS variables */
export const getPaletteVariables = (theme: Theme) => {

	if (theme.vars) {
		return {
			'--mui-palette-MosaicDataTable-background': 'var(--mui-palette-background-paper)',
			'--mui-palette-MosaicDataTable-highlight': 'color-mix(in srgb, rgb(var(--mui-palette-primary-mainChannel)), transparent 70%)',
			'--mui-palette-MosaicDataTable-rowHover': 'color-mix(in srgb, rgb(var(--mui-palette-background-paperChannel)), var(--mui-palette-common-onBackground) 7%)',
			'--mui-palette-MosaicDataTable-extraRow': 'color-mix(in srgb, rgb(var(--mui-palette-primary-mainChannel)), var(--mui-palette-background-paper) 90%)',
		};
	}

	// A theme without CSS variables emits none, so the values come from the palette itself
	const { palette } = theme;
	const background = palette.MosaicDataTable?.background ?? palette.background.paper;
	return {
		'--mui-palette-MosaicDataTable-background': background,
		'--mui-palette-MosaicDataTable-highlight': palette.MosaicDataTable?.highlight ?? `color-mix(in srgb, ${palette.primary.main}, transparent 70%)`,
		'--mui-palette-MosaicDataTable-rowHover': palette.MosaicDataTable?.rowHover ?? `color-mix(in srgb, ${background}, ${palette.mode === 'dark' ? '#fff' : '#000'} 7%)`,
		'--mui-palette-MosaicDataTable-extraRow': `color-mix(in srgb, ${palette.primary.main}, ${background} 90%)`,
	};
};

/** The rules of `styles.css` for what the core plugins put inside the cells */
export const cellContentStyles = {
	'.MosaicDataTable-docked': {
		height: '100%',
		width: '100%',
		position: 'relative',
		display: 'flex',
		flexDirection: 'row',
		flexWrap: 'nowrap',
		alignContent: 'flex-start',
		justifyContent: 'flex-start',
		alignItems: 'center',
	},
	'.MosaicDataTable-highlight': { backgroundColor: 'var(--_mdt-highlight)' },
	'.MosaicDataTable-padded': { padding: 8 },
	'.MosaicDataTable-control': { textAlign: 'center' },
	'.MosaicDataTable-skeleton-cell': { padding: '5px 10px' },
	'.MosaicDataTable-empty': { height: 150, pointerEvents: 'none' },
	'.MosaicDataTable-empty-content': {
		padding: 60,
		position: 'absolute',
		left: '50%',
		transform: 'translateX(-50%)',
		pointerEvents: 'none',
	},
	'.MosaicDataTable-animated-height': {
		transition: 'height var(--mosaic-height-transition-duration, 80ms) ease-in-out',
		'@media (prefers-reduced-motion: reduce)': { transition: 'none' },
	},
} as const;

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
