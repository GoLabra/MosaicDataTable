'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { implementations } from '@/implementations';
import ModeSwitch from './ModeSwitch';

export const DemoHeader = () => {

    // The published demo has trailing slashes
    const path = usePathname().replace(/(.)\/$/, '$1');
    const implementation = implementations.find(({ pages }) => pages.some(({ href }) => href === path));
    const page = implementation?.pages.find(({ href }) => href === path);

    return (
        <header className="demo-header demo-container">
            <div className="demo-bar">
                <Link href="/" className="demo-brand">MosaicDataTable</Link>

                <nav className="demo-tabs" aria-label="Implementations">
                    {implementations.map(({ name, pages }) => (
                        <Link key={name} href={pages[0].href} aria-current={name === implementation?.name ? 'true' : undefined}>{name}</Link>
                    ))}
                </nav>

                <ModeSwitch />
                <a href="https://github.com/GoLabra/MosaicDataTable" target="_blank" rel="noopener noreferrer">GitHub</a>
            </div>

            {implementation && implementation.pages.length > 1 && (
                <nav className="demo-pages" aria-label={`${implementation.name} examples`}>
                    {implementation.pages.map(({ href, label }) => (
                        <Link key={href} href={href} aria-current={href === path ? 'page' : undefined}>{label}</Link>
                    ))}
                </nav>
            )}

            {implementation && page && (
                <div className="demo-title">
                    <h1>{implementation.name} – {page.label}</h1>
                    <p>{page.description} <code>{implementation.packageName}</code></p>
                </div>
            )}
        </header>
    );
};
