import { NuqsAdapter } from 'nuqs/adapters/next/app';
import { Suspense } from 'react';
import { FullImplementationTable } from '@/examples/mui/full-implementation/full-implementation';

export default function MuiPage() {
    return (
        <Suspense fallback={<div>Loading...</div>}>
            <NuqsAdapter>
                <FullImplementationTable />
            </NuqsAdapter>
        </Suspense>
    );
}
