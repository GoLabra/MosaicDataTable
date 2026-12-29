import { useRef } from "react";

export const isSameList = (a: readonly unknown[], b: readonly unknown[]) => a.length === b.length && a.every((item, index) => item === b[index]);

/**
 * The previous list for as long as it holds the same items. Unlike a spread dependency array,
 * whose length has to be constant, it notices items being added or removed.
 */
export const useStableList = <T,>(list: T[]): T[] => {
    const ref = useRef(list);
    if (!isSameList(ref.current, list)) {
        ref.current = list;
    }
    return ref.current;
};
