# Mosaic Data Table

A lightweight, plugin-based React data table. The core renders a plain HTML `<table>` and depends on React alone; an optional module renders it with [Material UI](https://mui.com/). Everything else — sorting, filtering, selection, pinned columns, row details, loading states — is a plugin you opt into. Use only what you need.

**[Live demo →](https://golabra.github.io/MosaicDataTable/)**

## Features

- 🔌 Plugin architecture — the core stays small, features compose
- 📌 Pinned (sticky) columns, including responsive pinning by breakpoint
- 🔍 Filter row, column sorting, row selection, row details, row actions
- 💀 Skeleton loading and empty states
- 🎨 Themable via CSS variables, with or without Material UI
- 🧩 Write your own plugins against 23 documented hook points
- 🚀 Full TypeScript support

## Installation

```bash
npm install mosaic-data-table
```

Pick one entry point and import everything from it:

| Import from | Renders | Also needs |
|---|---|---|
| `mosaic-data-table` | Plain HTML, styled by `mosaic-data-table/styles.css` | `react`, `react-dom` |
| `mosaic-data-table/mui` | Material UI components, themed by your MUI theme | `@mui/material`, `@mui/icons-material`, `@mui/x-date-pickers`, `@emotion/react`, `@emotion/styled` |

`mosaic-data-table/mui` exports everything the core does, plus the plugins made of MUI controls: `RowActionsPlugin` and `FilterRowPlugin`.

### Upgrading from 0.0.x

The package root no longer uses Material UI. To keep the table as it was, change the import path:

```diff
- import { MosaicDataTable } from 'mosaic-data-table';
+ import { MosaicDataTable } from 'mosaic-data-table/mui';
```

`AbsoluteHeightContainer` is the same component in both entry points and no longer takes `sx`: use `style` or `className`, also in `slots.filler` (`sx={{ p: 5 }}` becomes `style={{ padding: 40 }}`).

## Quick start

```tsx
import { MosaicDataTable, useGridPlugins, CustomBodyCellContentRenderPlugin, ColumnDef } from 'mosaic-data-table';
import 'mosaic-data-table/styles.css';
// or, with Material UI, only: import { … } from 'mosaic-data-table/mui';

const headCells: ColumnDef[] = [
    { id: 'id',   header: 'ID',   width: 80,  cell: (row) => row.id },
    { id: 'name', header: 'Name', width: 200, cell: (row) => row.name },
];

const items = [
    { id: 1, name: 'John Doe' },
    { id: 2, name: 'Jane Doe' },
];

function MyTable() {
    const gridPlugins = useGridPlugins(
        CustomBodyCellContentRenderPlugin, // renders each column's `cell` function
    );

    return (
        <MosaicDataTable
            plugins={gridPlugins}
            headCells={headCells}
            items={items}
        />
    );
}
```

`CustomBodyCellContentRenderPlugin` is what executes the `cell` function of your columns — include it (first) in virtually every table.

## Core concepts

### `<MosaicDataTable>` props

| Prop | Type | Description |
|---|---|---|
| `headCells` | `ColumnDef[]` | Column definitions (see below) |
| `items` | `T[] \| null` | Row data. `null` renders no body rows — useful together with `SkeletonLoadingPlugin` while loading |
| `plugins` | `MosaicDataTablePlugin[]` | The features you opt into |
| `caption` | `string` | Hidden table caption, for accessibility |
| `getRowId` | `(row) => string \| number` | Optional. Which row is which, see [Row identity](#row-identity) |
| `slots` | `Partial<MosaicDataTableSlots>` | Replaces elements or controls of the table (see [Slots](#slots)) |
| `breakpoints` | `Breakpoints` | Breakpoints for responsive pins, from `createBreakpoints({ sm: 600, … })`. With MUI they come from the theme |
| …rest | `div` props, or `BoxProps` with MUI | Everything else (`className`, `style`, MUI's `sx`, …) is forwarded to the root container |

### Column definition (`ColumnDef`)

| Field | Type | Description |
|---|---|---|
| `id` | `string` | Unique column id. Also the key used by filter/summary/highlight plugins |
| `header` | `string \| () => string \| ReactNode` | Header content |
| `cell` | `(row) => ReactNode` | Cell content (rendered by `CustomBodyCellContentRenderPlugin`) |
| `width` | `number` | Column width in px. Strongly recommended for pinned columns (offsets are computed from it; defaults to 40) |
| `visible` | `boolean` | Default `true`. Combine with `useResponsiveHeadCellVisible({ breakpoint, direction })` to hide columns responsively |
| `hasSort` | `boolean` | Marks the column sortable (used by `ColumnSortPlugin`) |
| `pin` | `'left' \| 'right' \| true \| PinProps` | Pin the column (used by `PinnedColumnsPlugin`). `true` pins on both sides; use `createResponsivePin()` for breakpoint-dependent pinning |
| `highlight` | `boolean` | Highlight the column (used by `HighlightColumnPlugin`) |

### Row identity

Nothing to set up: a row keeps its elements, focus and open details included, when its data changes.

- Rows with an `id` field are told apart by it.
- Rows without one are followed by reference. When a new object takes the place of another, it counts as its edited version.
- `getRowId={(row) => row.uuid}` is there for rows whose identity is in another field. It is worth setting when rows without an `id` are re-fetched in another order.

### Plugins

Plugins are plain objects; the two hooks below just keep their identity stable across renders:

```tsx
const gridPlugins = useGridPlugins(
    CustomBodyCellContentRenderPlugin,          // a static plugin object
    usePluginWithParams(ColumnSortPlugin, {     // a plugin factory + params, memoized by param values
        order, orderBy, onSort,
    }),
);
```

**Order matters.** Plugins are applied sequentially: column-list plugins add their system columns in order, and content-render plugins wrap each other's output. A good baseline order is the one used in the demo: content render → filter row → sort → summary → padding → highlight → selection → row detail → fill-space → actions → pinned columns → skeleton → empty state.

Some plugins keep state in a small external store (`createRowSelectionStore()`, `createRowDetailStore()`, `createFilterRowStore()`). Create these once — `useMemo(() => createRowDetailStore(), [])` — and you can also drive them imperatively from outside the table (e.g. `rowDetailStore.open(id)`).

## Built-in plugins

### CustomBodyCellContentRenderPlugin

Renders each column's `cell(row)` function. No parameters — pass the object itself. Include it first.

### ColumnSortPlugin

Sort indicators + click handling for columns with `hasSort: true`. Sorting itself is up to you — react to `onSort`.

```tsx
usePluginWithParams(ColumnSortPlugin, {
    order: 'asc',                    // 'asc' | 'desc'
    orderBy: 'name',                 // string | null
    onSort: (sortBy, sortOrder) => { /* re-query / re-sort your items */ },
})
```

### FilterRowPlugin (`mosaic-data-table/mui`)

Adds a filter row under the header. Renders only while `visible` is `true`.

```tsx
usePluginWithParams(FilterRowPlugin, {
    visible: true,
    key: 'filter_row',                               // unique key for this filter row
    store: useMemo(() => createFilterRowStore(), []),
    filterChanged: (filter) => { /* Record<columnId, { operator, value }> */ },
    filterColumns: {
        name: 'string',                              // shorthand: just the type
        city: { type: 'string', ...DefaultStringFilterOptions },  // with operator menu
        age:  { type: 'number', ...DefaultNumberDateFilterOptions },
        country: {
            type: 'select',
            selectOptions: [{ value: 'AT', label: 'Austria' }, /* … */],
        },
        registered: 'date',                          // needs @mui/x-date-pickers
    },
})
```

Filter types: `'string' | 'number' | 'boolean' | 'select' | 'date' | 'time' | 'datetime'`. Passing an object instead of the type string lets you add an operator menu (`operators`, `defaultOperator`) — `DefaultStringFilterOptions` and `DefaultNumberDateFilterOptions` are ready-made sets. Date/time filters require your app to be wrapped in a `LocalizationProvider` from `@mui/x-date-pickers`.

Without MUI, build your own filter row on the core's `createFilterRowStore()`, `useRowFilter()` and `MosaicDataTableHeadRow` — the demo has [an example](https://github.com/GoLabra/MosaicDataTable/tree/main/packages/demo/src/examples/base/plugins).

### RowSelectionPlugin

Adds a checkbox column (pinned left).

```tsx
usePluginWithParams(RowSelectionPlugin, {
    rowSelectionStore: useMemo(() => createRowSelectionStore(), []),
    onGetRowId: (row) => row.id,      // optional, defaults to the row's identity
    onSelectOne: (id) => { /* … */ },
    onDeselectOne: (id) => { /* … */ },
    visible: true,                    // optional, default true
})
```

### RowDetailPlugin

Expandable detail row per data row, with an expander column (pinned left).

```tsx
const rowDetailStore = useMemo(() => createRowDetailStore(), []);

usePluginWithParams(RowDetailPlugin, {
    rowDetailStore,
    onGetRowId: (row) => row.id,      // optional, defaults to the row's identity
    getExpansionNode: (row, params) => <div>Details for {row.name}</div>,
    showExpanderButton: true,         // optional, default true
})
```

The store can be driven from anywhere: `toggle(id)`, `open(id)`, `close(id)`, `setParams(id, params)` (opens the row and passes `params` to `getExpansionNode`), `clear()`.

### RowActionsPlugin (`mosaic-data-table/mui`)

A `⋮` menu column (pinned right).

```tsx
usePluginWithParams(RowActionsPlugin, {
    actions: [
        { id: 'edit',   render: (row) => <MenuItem key={`edit-${row.id}`}>Edit</MenuItem> },
        { id: 'remove', render: (row) => <MenuItem key={`remove-${row.id}`}>Remove</MenuItem>,
          isVisible: (row) => !row.readonly },
    ],
})
```

### SummaryRowPlugin

Extra row appended after the data rows. Add several by using different `key`s.

```tsx
usePluginWithParams(SummaryRowPlugin, {
    key: 'totals',
    summaryColumns: {
        name: 'Total',
        tokens: () => <b>{total}</b>,   // string | ReactNode | function
    },
})
```

### PinnedColumnsPlugin

Makes columns with a `pin` definition sticky while the table scrolls horizontally. No parameters:

```tsx
usePluginWithParams(PinnedColumnsPlugin, {})
```

```tsx
// in your headCells:
{ id: 'name',   pin: 'left',  width: 200, /* … */ }          // always pinned
{ id: 'tokens', pin: createResponsivePin(true, 'lg', 'up'),  // pinned on both sides at ≥ lg
  width: 100, /* … */ }
```

`createResponsivePin(pin, breakpoint, direction)` activates the pin only when the breakpoint matches (`direction` `'up' | 'down'`, default `'down'`). Give pinned columns an explicit `width` — sticky offsets are computed from it.

### HighlightColumnPlugin / HighlightRowPlugin

```tsx
usePluginWithParams(HighlightColumnPlugin, {
    isColumnHighlighted: (headCellId) => headCellId === 'role',
})
// columns with `highlight: true` in their ColumnDef are highlighted too

usePluginWithParams(HighlightRowPlugin, {
    isRowHighlighted: (row) => row.status === 'Inactive',
})
```

### SkeletonLoadingPlugin

Replaces the body with skeleton rows while loading (and temporarily unpins columns so the skeleton spans cleanly).

```tsx
usePluginWithParams(SkeletonLoadingPlugin, {
    isLoading,
    rowsWhenEmpty: 5,          // skeleton rows when there is no previous data
    maxRowsWhenNotEmpty: 10,   // cap when re-loading over existing data
})
```

### EmptyDataPlugin

Shown when `items` is an empty array (not when it is `null`).

```tsx
usePluginWithParams(EmptyDataPlugin, { content: 'Wow, such empty!' })
```

### PaddingPlugin

Default cell padding, skipping the system columns.

```tsx
usePluginWithParams(PaddingPlugin, {
    skipCellHeads: ['sys_expansion', 'sys_selection', 'sys_actions'], // default
})
```

### ColumnsFillRowSpacePlugin

Appends an invisible flexible column so fixed-width columns don't stretch — keeps right-pinned action columns at the table edge. Pass the object itself, no parameters.

### HideHeaderPlugin

Collapses the header row (it stays in the layout for column sizing). Pass the object itself, no parameters.

### EventsPlugin

Click handlers for every part of the table. Row/cell handlers receive the React event, with the `row` / `columnDef` on `event.currentTarget`.

```tsx
usePluginWithParams(EventsPlugin, {
    bodyRowOnClick: (event) => console.log(event.currentTarget.row),
    bodyRowCellOnClick: (event) => console.log(event.currentTarget.columnDef, event.currentTarget.row),
    // also: tableOnClick, bodyOnClick, headOnClick, headRowOnClick, headRowCellOnClick
})
```

## Theming

The table reads these CSS variables, with or without MUI. Set them globally, on any ancestor, or on one table:

```css
:root {
    --mdt-background: #fff;     /* cell background */
    --mdt-highlight: #cfe3f7;   /* highlighted rows/columns */
    --mdt-row-hover: #f2f2f2;   /* row hover */
    --mdt-extra-row: #e8f1fb;   /* filter row (MUI) */
    --mdt-divider: #ddd;        /* row separators */

    /* without MUI only */
    --mdt-color: #222;          /* text */
    --mdt-primary: #1976d2;     /* controls; also the base of the default highlight */
}
```

**Without MUI**, the defaults follow the page's [`color-scheme`](https://developer.mozilla.org/docs/Web/CSS/color-scheme), so the table is dark where the page declares `color-scheme: dark`. They look like the MUI version's. The table inherits the page's font family. If your page's background is another one than MUI's (`#fff` / `#121212`), set `--mdt-background` to it: the table can't be transparent, as pinned columns cover the ones scrolling under them.

**With MUI**, the defaults come from your palette, and can be set in the theme:

```tsx
createTheme({
    cssVariables: true,
    palette: { MosaicDataTable: { background: '…', highlight: '…', rowHover: '…' } },
    components: { MosaicDataTable: { styleOverrides: { root: { /* … */ } } } },
})
```

The `--mui-palette-MosaicDataTable-*` variables (`background`, `highlight`, `rowHover`, `extraRow`) keep working. The styled roots (`MosaicDataTableRoot`, `MosaicDataTableRowRoot`, `MosaicDataTableCellRoot`, …) are exported from `mosaic-data-table/mui`.

### Slots

Every element and control goes through a slot: `Root`, `Container`, `Table`, `Head`, `Body`, `HeadRow`, `BodyRow`, `PlainRow`, `HeadCell`, `BodyCell`, `Checkbox`, `ExpandButton`, `SortLabel`, `Skeleton`. Replace any of them to integrate another UI kit; `mosaic-data-table/mui` is such a set. Define the object outside your component, so its identity is stable:

```tsx
const slots: Partial<MosaicDataTableSlots> = {
    Checkbox: ({ checked, onChange, ...rest }) => <MyCheckbox checked={checked} onCheckedChange={onChange} {...rest} />,
};

<MosaicDataTable slots={slots} /* … */ />
```

Row and cell slots receive the plugins' styles as `sx`. A plugin rendering its own rows or cells takes them from `useMosaicDataTableSlots()`.

## Writing your own plugin

A plugin is an object with a `scope` (one or several hook points) and the matching functions. Each function receives a single props object.

```tsx
import { MosaicDataTableBodyCellStylePlugin } from 'mosaic-data-table';

export const RedCellPlugin: MosaicDataTableBodyCellStylePlugin = {
    scope: 'body-cell-style',
    getBodyCellStyle: ({ headcell, row, gridApi }) => {
        return { backgroundColor: '#ff000070' };
    },
};
```

A plugin can implement several scopes at once — for example `RowSelectionPlugin` is both a `grid-columns` plugin (adds the checkbox column) and a `body-cell-content-render` plugin (renders the checkbox):

```tsx
scope: ['grid-columns', 'body-cell-content-render'] as const
```

Style plugins return plain CSS properties in the core, applied as an inline `style`: no nested selectors, theme shorthands (`p: 1`) or `!important` — use a `className` from a props plugin for those. Typed from `mosaic-data-table/mui`, they return `sx`, with all it supports.

Content-render plugins receive the output of the previous plugin as `children` — return `children` untouched for cells you don't handle, so the chain keeps working.

### Available hook points

| Scope | Interface | Purpose |
|---|---|---|
| `grid-columns` | `MosaicDataTableGridColumnsPlugin` | Add / remove / transform columns |
| `body-render` | `MosaicDataTableBodyRenderPlugin` | Replace the whole table body |
| `head-row-render` / `body-row-render` | `…HeadRowRenderPlugin` / `…BodyRowRenderPlugin` | Replace a header / body row |
| `head-cell-render` / `body-cell-render` | `…HeadCellRenderPlugin` / `…BodyCellRenderPlugin` | Replace a header / body cell |
| `head-cell-content-render` / `body-cell-content-render` | `…HeadCellContentRenderPlugin` / `…BodyCellContentRenderPlugin` | Wrap / provide cell content (chained through `children`) |
| `head-row-style` / `body-row-style` | `…HeadRowStylePlugin` / `…BodyRowStylePlugin` | Style for rows (`sx` with MUI) |
| `head-cell-style` / `body-cell-style` | `…HeadCellStylePlugin` / `…BodyCellStylePlugin` | Style for cells (`sx` with MUI) |
| `head-extra-row-start` / `head-extra-row-end` | `…HeadExtraRowStartPlugin` / `…HeadExtraRowEndPlugin` | Extra rows around the header row (e.g. filter row) |
| `body-extra-row-start` / `body-extra-row-end` | `…BodyExtraRowStartPlugin` / `…BodyExtraRowEndPlugin` | Extra rows around the data rows (e.g. summary row) |
| `table-props` / `body-props` / `head-props` | `…PropsPlugin` / `…BodyPropsPlugin` / `…HeadPropsPlugin` | Extra props on the table / body / head |
| `body-row-props` / `body-row-cell-props` | `…BodyRowPropsPlugin` / `…BodyRowCellPropsPlugin` | Extra props on body rows / cells |
| `head-row-props` / `head-row-cell-props` | `…HeadRowPropsPlugin` / `…HeadRowCellPropsPlugin` | Extra props on header rows / cells |

The [built-in plugins](https://github.com/GoLabra/MosaicDataTable/tree/main/packages/mosaic-data-table/plugins) are the best reference implementations. Column-scoped content plugins can also set `renderBodyCellContentColumnScope` / `renderHeadCellContentColumnScope` to limit which columns they run for.

## Notes

- `PaddingPluggin` and `SkeleonRows` (old misspelled export names) still work but are deprecated — use `PaddingPlugin` and `SkeletonRows`.

## License

MIT
