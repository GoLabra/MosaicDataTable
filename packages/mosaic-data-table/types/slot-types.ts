import type { ComponentPropsWithoutRef, ComponentType, ReactNode } from 'react';
import type { CellElementProps, GridStyle, RowElementProps, SectionElementProps, TableElementProps } from './table-types';

export type RowSlotProps = RowElementProps & {
	sx?: GridStyle;
	/** Highlight the row under the pointer */
	hover?: boolean;
};

export type CellSlotProps = CellElementProps & { sx?: GridStyle };

export interface CheckboxSlotProps {
	checked: boolean;
	onChange: (checked: boolean) => void;
	'aria-label': string;
}

export interface ExpandButtonSlotProps {
	open: boolean;
	onClick: () => void;
}

export interface SortLabelSlotProps {
	active: boolean;
	direction: 'asc' | 'desc';
	onClick: () => void;
	children?: ReactNode;
}

/** Everything the grid renders through. A UI kit integration replaces some or all of them. */
export interface MosaicDataTableSlots {
	Root: ComponentType<ComponentPropsWithoutRef<'div'>>;
	/** Scrolls the table horizontally */
	Container: ComponentType<ComponentPropsWithoutRef<'div'>>;
	Table: ComponentType<TableElementProps>;
	Head: ComponentType<SectionElementProps>;
	Body: ComponentType<SectionElementProps>;
	HeadRow: ComponentType<RowSlotProps>;
	BodyRow: ComponentType<RowSlotProps>;
	/** Row without the data row look (separators, hover), for placeholders */
	PlainRow: ComponentType<RowSlotProps>;
	HeadCell: ComponentType<CellSlotProps>;
	BodyCell: ComponentType<CellSlotProps>;

	Checkbox: ComponentType<CheckboxSlotProps>;
	ExpandButton: ComponentType<ExpandButtonSlotProps>;
	SortLabel: ComponentType<SortLabelSlotProps>;
	Skeleton: ComponentType;
}
