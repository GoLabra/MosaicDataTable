export interface DemoPage {
    href: string;
    label: string;
    description: string;
}

export interface Implementation {
    name: string;
    description: string;
    /** What the examples import the grid from */
    packageName: string;
    /** The first one is where the implementation opens */
    pages: [DemoPage, ...DemoPage[]];
}

/**
 * The base grid and the UI kits built on it. The home page and the navigation are made from this list.
 *
 * To add one: an entry here, its routes in `src/app/<name>` (with a `layout.tsx` for the providers and
 * styles it needs) and its examples in `src/examples/<name>`.
 */
export const implementations: Implementation[] = [
    {
        name: 'Base',
        description: 'Plain HTML, styled with CSS variables. Depends on React alone, and is what the others are built on.',
        packageName: 'mosaic-data-table',
        pages: [
            { href: '/base', label: 'Full', description: 'Sorting, selection, details and pinned columns, with a filter row and row actions made of plain HTML.' },
            { href: '/base/basic', label: 'Basic', description: 'The least you need for a table.' },
            { href: '/base/keepItSimple', label: 'Keep it simple', description: 'Turn the features on and off one by one.' },
            { href: '/base/more', label: 'More examples', description: 'Theming, slots, row highlight, custom plugins, row details, events and inline edit. They work the same with a UI kit: only the import changes.' },
        ],
    },
    {
        name: 'Material UI',
        description: 'The same grid made of Material UI components and themed by your MUI theme, plus a filter row and an actions menu.',
        packageName: 'mosaic-data-table/mui',
        pages: [
            { href: '/mui', label: 'Full', description: 'Every plugin together, with the state kept in the URL.' },
            { href: '/mui/basic', label: 'Basic', description: 'The least you need for a table with row actions.' },
            { href: '/mui/keepItSimple', label: 'Keep it simple', description: 'Turn the features on and off one by one.' },
        ],
    },
];
