/** The release the page offers. The links below follow it; the sizes do not. */
export const VERSION = "0.2.1";

const REPO = "https://github.com/ravmax-rdl/takt";
const FILES = `${REPO}/releases/download/v${VERSION}`;
const DOCS = "https://taktdocs.ravmax.xyz/docs";

/** Where the page lives, for the canonical link and the share image. */
export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.NODE_ENV === "production"
    ? "https://takt.ravmax.xyz"
    : "http://localhost:3000");

export const LINKS = {
  repo: REPO,
  issues: `${REPO}/issues`,
  release: `${REPO}/releases/tag/v${VERSION}`,
  changelog: `${DOCS}/changelog/`,
  license: `${REPO}/blob/main/LICENSE`,
  gpui: "https://github.com/longbridge/gpui-kit",
  docs: (path = "") => (path ? `${DOCS}/${path}/` : `${DOCS}/`),
};

export const DOWNLOADS = [
  {
    id: "windows",
    name: "Windows",
    detail: "x64, .zip",
    size: "14.9 MB",
    href: `${FILES}/takt-windows-x64.zip`,
    note: null,
  },
  {
    id: "macos",
    name: "macOS",
    detail: "Apple silicon, .tar.gz",
    size: "14.8 MB",
    href: `${FILES}/takt-macos-arm64.tar.gz`,
    note: "Not tried on a Mac yet",
  },
  {
    id: "linux",
    name: "Linux",
    detail: "x64, .tar.gz",
    size: "23.6 MB",
    href: `${FILES}/takt-linux-x64.tar.gz`,
    note: "No tray icon",
  },
] as const;
