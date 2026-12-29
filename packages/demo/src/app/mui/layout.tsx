import CssBaseline from '@mui/material/CssBaseline';
import { ThemeProvider } from '@mui/material/styles';
import { AppRouterCacheProvider } from '@mui/material-nextjs/v16-appRouter';
import type { ReactNode } from 'react';
import theme from '@/examples/mui/shared/theme';
import { ClientProviders } from './providers';

export default function MuiLayout({ children }: { children: ReactNode }) {
    return (
        <AppRouterCacheProvider options={{ enableCssLayer: false }}>
            {/* The mode comes from the demo's own switch, through the same storage key */}
            <ThemeProvider theme={theme} defaultMode="system" modeStorageKey="theme-mode">
                <CssBaseline enableColorScheme />
                <ClientProviders>{children}</ClientProviders>
            </ThemeProvider>
        </AppRouterCacheProvider>
    );
}
