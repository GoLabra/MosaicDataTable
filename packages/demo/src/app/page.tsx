import Link from 'next/link';
import { implementations } from '@/implementations';

export default function Home() {

    return (
        <>
            <h1>MosaicDataTable</h1>
            <p>A plugin-based React data table. One grid, rendered plain or with the UI kit you already use.</p>

            <ul className="demo-cards">
                {implementations.map(({ name, description, packageName, pages }) => (
                    <li key={name}>
                        <h2><Link href={pages[0].href}>{name}</Link></h2>
                        <p>{description}</p>
                        <code>{packageName}</code>
                        {pages.length > 1 && (
                            <ul>
                                {pages.map(({ href, label }) => <li key={href}><Link href={href}>{label}</Link></li>)}
                            </ul>
                        )}
                    </li>
                ))}
            </ul>
        </>
    );
}
