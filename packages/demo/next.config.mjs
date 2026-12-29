/** @type {import('next').NextConfig} */

const nextConfig = {
    // Lets other devices on the local network use the dev server
    allowedDevOrigins: ['192.168.1.*'],
    // For Github Pages
    ...((process.env.DEPLOY_ENV === 'gh-pages') && {
        output: 'export',
        // A folder per page: `mui.html` next to the `mui` folder is ambiguous for GitHub Pages
        trailingSlash: true,
        basePath: '/MosaicDataTable',
        assetPrefix: '/MosaicDataTable/',
        images: {
            unoptimized: true
        }
    })
};

export default nextConfig;
