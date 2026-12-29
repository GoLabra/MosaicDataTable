import type { ComponentPropsWithoutRef, CSSProperties, ReactNode } from 'react';
import { useMeasuredHeight } from '../hooks/useMeasuredHeight';

interface AbsoluteHeightContainerProps {
    children?: ReactNode;
    className?: string;
    style?: CSSProperties;
    enableAnimation?: boolean;
    slots?: {
        filler?: ComponentPropsWithoutRef<'div'>;
    };
}

export const AbsoluteHeightContainer = (props: AbsoluteHeightContainerProps) => {

    const { ref, height } = useMeasuredHeight(props.children);
    const { className, style, ...filler } = props.slots?.filler ?? {};

    return (
        <>
            <div ref={ref} className={props.className} style={{ width: '100%', boxSizing: 'border-box', ...props.style, position: 'absolute' }}>
                {props.children}
            </div>

            <div
                {...filler}
                className={[props.enableAnimation && 'MosaicDataTable-animated-height', className].filter(Boolean).join(' ') || undefined}
                style={{ height, ...style }}
            />
        </>
    );
};
