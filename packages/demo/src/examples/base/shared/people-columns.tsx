import { type ColumnDef, createResponsivePin } from 'mosaic-data-table';

export const peopleColumns: ColumnDef[] = [
    { id: 'id', header: 'ID', width: 80, hasSort: true, cell: (row) => row.id },
    { id: 'name', header: 'Name', width: 180, hasSort: true, pin: 'left', highlight: true, cell: (row) => row.name },
    { id: 'email', header: 'Email', width: 240, hasSort: true, cell: (row) => row.email },
    { id: 'city', header: 'City', width: 150, hasSort: true, cell: (row) => row.city },
    { id: 'address', header: 'Address', width: 240, cell: (row) => row.address },
    { id: 'phone', header: 'Phone', width: 160, cell: (row) => row.phone },
    { id: 'role', header: 'Role', width: 120, cell: (row) => row.role },
    { id: 'tokens', header: 'Tokens', width: 100, hasSort: true, pin: createResponsivePin('right', 'md', 'up'), cell: (row) => row.tokens },
];
