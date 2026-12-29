import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { DemoHeader } from '@/components/demo-header';
import { initColorModeScript } from '@/components/color-mode';
import { roboto } from '@/fonts';
import './globals.css';

export const metadata: Metadata = {
    title: 'MosaicDataTable',
    description: 'Plugin-based React data table, with or without a UI kit',
};

// Nothing of a UI kit in here: each implementation brings its own in its layout
export default function RootLayout({ children }: { children: ReactNode }) {
    return (
        <html lang="en" className={roboto.className} suppressHydrationWarning>
            <body>
                <script dangerouslySetInnerHTML={{ __html: initColorModeScript }} />
                <DemoHeader />
                <main className="demo-container">{children}</main>
            </body>
        </html>
    );
}
