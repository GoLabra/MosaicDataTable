import type { ReactNode } from 'react';
import { CustomPluginTable } from '@/examples/base/custom-plugin/custom-plugin';
import { EventsTable } from '@/examples/base/events/events';
import { InlineEditTable } from '@/examples/base/inline-edit/inline-edit';
import { RowDetailTable } from '@/examples/base/row-detail/row-detail';
import { RowHighlightTable } from '@/examples/base/row-highlight/row-highlight';
import { SlotsTable } from '@/examples/base/slots/slots';
import { ThemingTable } from '@/examples/base/theming/theming';

const Example = ({ title, description, children }: { title: string, description: string, children: ReactNode }) => (
    <section className="demo-example">
        <h2>{title}</h2>
        <p>{description}</p>
        {children}
    </section>
);

export default function MorePage() {
    return (
        <>
            <Example title="Theming" description="CSS variables, on one table or on the whole page.">
                <ThemingTable />
            </Example>
            <Example title="Slots" description="Your own controls in place of the grid's: here, a switch that selects the row and a + that opens its details.">
                <SlotsTable />
            </Example>
            <Example title="Row highlight" description="Highlights the rows a function picks.">
                <RowHighlightTable />
            </Example>
            <Example title="Custom plugins" description="One gives the cells a style, the other wraps their content.">
                <CustomPluginTable />
            </Example>
            <Example title="Row details" description="Opened by the expander, or from anywhere through the store, which can also send params to them.">
                <RowDetailTable />
            </Example>
            <Example title="Events" description="Click handlers for every part of the table, with the row and the column at hand.">
                <EventsTable />
            </Example>
            <Example title="Inline edit" description="Click a name or a city to edit it.">
                <InlineEditTable />
            </Example>
        </>
    );
}
