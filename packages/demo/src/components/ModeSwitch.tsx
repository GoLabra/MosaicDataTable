'use client';

import { useEffect, useSyncExternalStore } from 'react';
import { applyColorMode, type ColorMode, getColorMode, setColorMode, subscribeToColorMode } from './color-mode';

export default function ModeSwitch() {

    const mode = useSyncExternalStore<ColorMode>(subscribeToColorMode, getColorMode, () => 'system');

    useEffect(() => subscribeToColorMode(applyColorMode), []);

    return (
        <select aria-label="Theme" value={mode} onChange={(event) => setColorMode(event.target.value as ColorMode)}>
            <option value="system">System</option>
            <option value="light">Light</option>
            <option value="dark">Dark</option>
        </select>
    );
}
