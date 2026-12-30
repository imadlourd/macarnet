// what: whether a hidden WebView may load an address: web addresses only, and only the given hosts when listed.
const hostOf = (url: string): string | null => {
  try {
    const parsed = new URL(url);
    return parsed.protocol === "https:" || parsed.protocol === "http:" ? parsed.hostname.toLowerCase() : null;
  } catch {
    return null;
  }
};

export const isAllowedAddress = (url: string, hosts: string[] | null): boolean => {
  const host = hostOf(url);
  if (host === null) return false;
  return hosts === null || hosts.some(allowed => host === allowed || host.endsWith(`.${allowed}`));
};
