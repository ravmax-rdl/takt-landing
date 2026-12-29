/** The release the page offers. The links below follow it; the sizes do not. */
export const VERSION = "0.2.0";

const REPO = "https://github.com/ravmax-rdl/takt";
const FILES = `${REPO}/releases/download/v${VERSION}`;

export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

export const LINKS = {
  repo: REPO,
  issues: `${REPO}/issues`,
  release: `${REPO}/releases/tag/v${VERSION}`,
  changelog: `${REPO}/blob/main/CHANGELOG.md`,
  license: `${REPO}/blob/main/LICENSE`,
  gpui: "https://github.com/longbridge/gpui-kit",
  docs: (anchor: string) => `${REPO}#${anchor}`,
};

export const DOWNLOADS = [
  {
    id: "windows",
    name: "Windows",
    detail: "x64, .zip",
    size: "15.0 MB",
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
    size: "23.7 MB",
    href: `${FILES}/takt-linux-x64.tar.gz`,
    note: "No tray icon",
  },
] as const;
