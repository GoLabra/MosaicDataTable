import { type ReactNode, useEffect, useRef, useState } from 'react';

/** Follows the rendered height of an absolutely positioned element, for a filler that reserves its space */
export const useMeasuredHeight = (children: ReactNode) => {
    const ref = useRef<HTMLDivElement>(null);
    const [height, setHeight] = useState(0);

    const measure = () => {
        if (ref.current) {
            setHeight(ref.current.offsetHeight);
        }
    };

    useEffect(() => {
        const element = ref.current;
        if (!element) {
            return;
        }
        const observer = new ResizeObserver(measure);
        observer.observe(element);
        return () => observer.disconnect();
    }, []);

    useEffect(measure, [children]);

    return { ref, height };
};
