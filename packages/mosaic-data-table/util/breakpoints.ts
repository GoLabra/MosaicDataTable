export type Breakpoint = 'xs' | 'sm' | 'md' | 'lg' | 'xl' | (string & {}) | number;

/** Turns a breakpoint into a media query. A MUI theme's `breakpoints` satisfies it too. */
export interface Breakpoints {
	up: (breakpoint: any) => string;
	down: (breakpoint: any) => string;
}

export const DEFAULT_BREAKPOINT_VALUES: Record<string, number> = { xs: 0, sm: 600, md: 900, lg: 1200, xl: 1536 };

export const createBreakpoints = (values: Record<string, number> = DEFAULT_BREAKPOINT_VALUES): Breakpoints => {

	const toPixels = (breakpoint: Breakpoint) => {
		const pixels = typeof breakpoint === 'number' ? breakpoint : values[breakpoint];
		if (pixels === undefined) {
			throw new Error(`mosaic-data-table: unknown breakpoint "${breakpoint}"`);
		}
		return pixels;
	};

	return {
		up: (breakpoint: Breakpoint) => `@media (min-width:${toPixels(breakpoint)}px)`,
		// Just under the breakpoint, so `up` and `down` never match together
		down: (breakpoint: Breakpoint) => `@media (max-width:${toPixels(breakpoint) - 0.05}px)`,
	};
};

export const defaultBreakpoints = createBreakpoints();

/** The condition alone, as `window.matchMedia` takes it */
export const toMediaCondition = (mediaQuery: string) => mediaQuery.replace(/^@media\s*/i, '');
