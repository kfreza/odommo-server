// "https://odommo.vercel.app/" → "https://odommo.vercel.app"
// Browsers send the Origin header without a trailing slash, so allowlist entries must match that.
export const normalizeUrl = (value: string): string => {
  let url = value.trim();
  while (url.endsWith("/")) {
    url = url.slice(0, -1);
  }
  return url;
};
