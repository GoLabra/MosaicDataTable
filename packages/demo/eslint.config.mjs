import nextCoreWebVitals from 'eslint-config-next/core-web-vitals';

const config = [
    ...nextCoreWebVitals,
    // Pre-existing patterns in the demo; the rule is new in eslint-config-next 16
    { rules: { 'react-hooks/set-state-in-effect': 'warn' } },
    { ignores: ['.next/**', 'out/**', 'next-env.d.ts'] },
];

export default config;
