import { useCallback, useSyncExternalStore } from "react";
import { Breakpoint, Breakpoints, defaultBreakpoints, toMediaCondition } from "../util/breakpoints";

interface ResponsivePinProps {
    breakpoint: Breakpoint;
    direction?: 'up' | 'down';
    breakpoints?: Breakpoints;
}
export const useResponsiveHeadCellVisible = ({
    breakpoint,
    direction = 'up',
    breakpoints = defaultBreakpoints
}: ResponsivePinProps): boolean => {

    const query = toMediaCondition(breakpoints[direction](breakpoint));

    return useSyncExternalStore(
        useCallback((listener: () => void) => {
            const mediaQueryList = window.matchMedia(query);
            mediaQueryList.addEventListener('change', listener);
            return () => mediaQueryList.removeEventListener('change', listener);
        }, [query]),
        () => window.matchMedia(query).matches,
        () => false
    );
}
