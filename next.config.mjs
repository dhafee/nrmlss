/** @type {import('next').NextConfig} */
const nextConfig = {
  async rewrites() {
    return ["pitch-video", "divine-cv", "michael-cv"].map(slug => ({
      source: "/" + slug,
      destination: "/review/" + slug + ".html",
    }));
  },
  async headers() {
    return [{
      source: "/review/founder.mp4",
      headers: [{ key: "X-Robots-Tag", value: "noindex, noarchive" }],
    }];
  },
  experimental: {
    serverActions: {
      bodySizeLimit: "3mb",
    },
  },
};

export default nextConfig;
