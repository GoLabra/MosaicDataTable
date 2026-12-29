import ExpandLessIcon from '@mui/icons-material/ExpandLess';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import { Box, Checkbox, IconButton, Skeleton, Table, TableBody, TableContainer, TableHead, TableRow, TableSortLabel } from '@mui/material';
import type { ComponentType } from 'react';
import type { MosaicDataTableSlots } from '../types/slot-types';
import { MosaicDataTableCellRoot, MosaicDataTableHeadRowRoot, MosaicDataTableRoot, MosaicDataTableRowRoot } from './style';

const visuallyHidden = {
	border: 0,
	clip: 'rect(0 0 0 0)',
	height: '1px',
	margin: '-1px',
	overflow: 'hidden',
	padding: 0,
	position: 'absolute',
	whiteSpace: 'nowrap',
	width: '1px',
} as const;

// The core types `sx` as plain CSS; MUI's elements take that and more
const asSlot = (component: unknown) => component as ComponentType<any>;

export const muiSlots: MosaicDataTableSlots = {
	Root: asSlot(MosaicDataTableRoot),
	Container: asSlot(TableContainer),
	// Not `collapse`, MUI's default: Firefox paints the background of a cell over the line above it
	Table: (props) => <Table sx={{ height: '100%', borderCollapse: 'separate' }} size="medium" {...props} />,
	Head: asSlot(TableHead),
	Body: asSlot(TableBody),
	HeadRow: asSlot(MosaicDataTableHeadRowRoot),
	BodyRow: asSlot(MosaicDataTableRowRoot),
	PlainRow: asSlot(TableRow),
	HeadCell: asSlot(MosaicDataTableCellRoot),
	BodyCell: asSlot(MosaicDataTableCellRoot),

	Checkbox: ({ checked, onChange, 'aria-label': ariaLabel }) => (
		<Checkbox
			checked={checked}
			onChange={(event) => onChange(event.target.checked)}
			sx={{
				padding: 1,
				margin: '0 3px'
			}}
			slotProps={{
				input: { 'aria-label': ariaLabel }
			}}
		/>
	),
	ExpandButton: ({ open, onClick }) => (
		<IconButton onClick={onClick} size="medium" sx={{ m: '0 3px' }} aria-label="Row details" aria-expanded={open}>
			{open ? <ExpandLessIcon /> : <ExpandMoreIcon />}
		</IconButton>
	),
	SortLabel: ({ active, direction, onClick, children }) => (
		<TableSortLabel active={active} direction={direction} onClick={onClick}>
			{children}

			{active ? (
				<Box component="span" sx={visuallyHidden}>
					{direction === 'desc' ? 'sorted descending' : 'sorted ascending'}
				</Box>
			) : null}
		</TableSortLabel>
	),
	Skeleton: () => <Skeleton variant="text" sx={{ fontSize: '1rem', flexGrow: 1 }} />,
};
