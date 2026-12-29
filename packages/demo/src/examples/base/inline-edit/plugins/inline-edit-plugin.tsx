import type { MosaicDataTableBodyCellContentRenderPlugin } from 'mosaic-data-table';
import { type ReactNode, useState } from 'react';

export const InlineEditPlugin = (props: {
    /** The columns that can be edited */
    columns: readonly string[];
    onChange: (row: any, columnId: string, value: string) => void;
}): MosaicDataTableBodyCellContentRenderPlugin => ({
    scope: 'body-cell-content-render',
    renderBodyCellContent: ({ headcell, row, children }) => props.columns.includes(headcell.id)
        ? <EditableCell value={row[headcell.id]} label={headcell.id} onChange={(value) => props.onChange(row, headcell.id, value)}>{children}</EditableCell>
        : children,
});

const EditableCell = (props: { value: string, label: string, onChange: (value: string) => void, children: ReactNode }) => {

    const [isEditing, setIsEditing] = useState(false);

    if (!isEditing) {
        return (
            <button type="button" aria-label={`Edit ${props.label}: ${props.value}`} className="demo-editable" onClick={() => setIsEditing(true)}>
                {props.children}
            </button>
        );
    }

    return (
        <input
            autoFocus
            aria-label={props.label}
            defaultValue={props.value}
            style={{ width: '100%', padding: 8, font: 'inherit' }}
            onKeyDown={(event) => {
                if (event.key === 'Enter') {
                    event.currentTarget.blur();
                }
            }}
            onBlur={(event) => {
                props.onChange(event.target.value);
                setIsEditing(false);
            }}
        />
    );
};
