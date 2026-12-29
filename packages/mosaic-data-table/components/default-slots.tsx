import type { MosaicDataTableSlots, RowSlotProps } from '../types/slot-types';

const classNames = (...names: Array<string | false | undefined>) => names.filter(Boolean).join(' ');

const createRow = (baseClassName?: string) => ({ sx, hover, style, className, ...rest }: RowSlotProps) => (
	<tr
		{...rest}
		className={classNames(baseClassName, hover && 'MosaicDataTable-row-hover', className) || undefined}
		style={{ ...sx, ...style }}
	/>
);

const Chevron = ({ up }: { up: boolean }) => (
	<svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor" aria-hidden="true">
		<path d={up ? 'm12 8-6 6 1.41 1.41L12 10.83l4.59 4.58L18 14z' : 'M16.59 8.59 12 13.17 7.41 8.59 6 10l6 6 6-6z'} />
	</svg>
);

/** Plain HTML, styled by `mosaic-data-table/styles.css` */
export const defaultSlots: MosaicDataTableSlots = {
	Root: (props) => <div {...props} />,
	Container: (props) => <div {...props} />,
	Table: ({ className, ...rest }) => <table {...rest} className={classNames('MosaicDataTable-table', className)} />,
	Head: (props) => <thead {...props} />,
	Body: (props) => <tbody {...props} />,
	HeadRow: createRow('MosaicDataTable-head-row'),
	BodyRow: createRow('MosaicDataTable-row'),
	PlainRow: createRow(),
	HeadCell: ({ sx, style, className, ...rest }) => (
		<th scope="col" {...rest} className={classNames('MosaicDataTable-cell', className)} style={{ ...sx, ...style }} />
	),
	BodyCell: ({ sx, style, className, ...rest }) => (
		<td {...rest} className={classNames('MosaicDataTable-cell', className)} style={{ ...sx, ...style }} />
	),

	Checkbox: ({ onChange, ...rest }) => (
		<input
			{...rest}
			type="checkbox"
			className="MosaicDataTable-checkbox"
			onChange={(event) => onChange(event.target.checked)}
		/>
	),
	ExpandButton: ({ open, onClick }) => (
		<button
			type="button"
			className="MosaicDataTable-icon-button"
			aria-label="Row details"
			aria-expanded={open}
			onClick={onClick}
		>
			<Chevron up={open} />
		</button>
	),
	SortLabel: ({ active, direction, onClick, children }) => (
		<button
			type="button"
			className={classNames('MosaicDataTable-sort-label', active && 'MosaicDataTable-sort-label-active')}
			onClick={onClick}
		>
			{children}
			<span className="MosaicDataTable-sort-icon" aria-hidden="true">{direction === 'desc' ? '↓' : '↑'}</span>
			{active && (
				<span className="MosaicDataTable-visually-hidden">
					{direction === 'desc' ? 'sorted descending' : 'sorted ascending'}
				</span>
			)}
		</button>
	),
	Skeleton: () => <span className="MosaicDataTable-skeleton" />,
};
