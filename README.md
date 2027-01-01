# takt landing page

The website for [takt](https://github.com/ravmax-rdl/takt), a desktop client for Google Calendar and Google Tasks. The docs are at https://takt.ravmax.xyz/docs.

![The landing page](docs/images/home.png)

Built with Next.js, Tailwind CSS and Motion.

## Running it

You need [Bun](https://bun.sh).

```bash
bun install
bun dev          # http://localhost:3000
```

Before a change goes in, run `bun test`, `bun run lint` and `bun run build`.

## Publishing

Every merge to `main` goes live at https://takt.ravmax.xyz. The canonical link and the share image use that address; to publish the site elsewhere, set `NEXT_PUBLIC_SITE_URL` when you build.

For a new takt release, update the version and the download sizes in `lib/site.ts`, and the line beside the version in `app/page.tsx`. Merge only once the release is published: the links lead to its files. Docs links live in `LINKS.docs` and follow the docs site, not the GitHub README.

## License

[MIT](LICENSE)
