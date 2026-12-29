import type { Filter, Order } from 'mosaic-data-table';
import { useMemo, useState } from 'react';

// The grid only reports what the user asks for. What to do with it, here or on a server, is up to the app.
export const useSortedFiltered = (items: any[]) => {

    const [order, setOrder] = useState<{ by: string | null, order: Order }>({ by: null, order: 'asc' });
    const [filter, setFilter] = useState<Filter>({});

    const rows = useMemo(() => {
        const { by } = order;
        const direction = order.order === 'asc' ? 1 : -1;
        const filtered = items.filter((row) => Object.entries(filter)
            .every(([id, { value }]) => String(row[id]).toLowerCase().includes(String(value).toLowerCase())));
        return by === null ? filtered : filtered.sort((a, b) =>
            direction * String(a[by]).localeCompare(String(b[by]), undefined, { numeric: true }));
    }, [items, filter, order]);

    return { rows, order, setOrder, setFilter };
};
