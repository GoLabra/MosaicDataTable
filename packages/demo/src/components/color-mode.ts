export type ColorMode = 'system' | 'light' | 'dark';

const STORAGE_KEY = 'theme-mode';

export const getColorMode = (): ColorMode => (localStorage.getItem(STORAGE_KEY) as ColorMode | null) ?? 'system';

/** Tells the page and the UI kits: `.light` / `.dark` on the root, and a `storage` event, which MUI follows */
export const setColorMode = (mode: ColorMode) => {
    localStorage.setItem(STORAGE_KEY, mode);
    window.dispatchEvent(new StorageEvent('storage', { key: STORAGE_KEY, newValue: mode }));
};

export const applyColorMode = () => {
    const mode = getColorMode();
    const isDark = mode === 'dark' || (mode === 'system' && matchMedia('(prefers-color-scheme: dark)').matches);
    document.documentElement.classList.toggle('dark', isDark);
    document.documentElement.classList.toggle('light', !isDark);
};

export const subscribeToColorMode = (listener: () => void) => {
    const systemMode = matchMedia('(prefers-color-scheme: dark)');
    window.addEventListener('storage', listener);
    systemMode.addEventListener('change', listener);
    return () => {
        window.removeEventListener('storage', listener);
        systemMode.removeEventListener('change', listener);
    };
};

/** `applyColorMode` before the first paint, so the page doesn't flash in the other mode */
export const initColorModeScript = `(function () {
    var mode = 'system';
    try { mode = localStorage.getItem('${STORAGE_KEY}') || mode; } catch (e) {}
    var isDark = mode === 'dark' || (mode === 'system' && matchMedia('(prefers-color-scheme: dark)').matches);
    document.documentElement.classList.add(isDark ? 'dark' : 'light');
})()`;
