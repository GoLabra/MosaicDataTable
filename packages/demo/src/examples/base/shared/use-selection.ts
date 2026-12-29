import { createRowSelectionStore } from 'mosaic-data-table';
import { useCallback, useMemo, useState } from 'react';

// The store keeps the checkboxes. The callbacks are for the app: here, to list the selected ids.
export const useSelection = () => {

    const [selected, setSelected] = useState<number[]>([]);

    return {
        selected,
        rowSelectionStore: useMemo(() => createRowSelectionStore(), []),
        onSelectOne: useCallback((id: number) => setSelected((selected) => [...selected, id]), []),
        onDeselectOne: useCallback((id: number) => setSelected((selected) => selected.filter((other) => other !== id)), []),
    };
};
