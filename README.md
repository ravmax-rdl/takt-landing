# takt landing page

The site for [takt](https://github.com/ravmax-rdl/takt), a desktop app for Google Calendar and Google Tasks. One static page, built with Next.js 16, Tailwind 4 and Motion.

## Run it

```bash
bun install
bun dev
```

| Command | What it does |
| --- | --- |
| `bun test` | Tests the theme generator and the quick-add reader |
| `bun run typecheck` | Generates the route types, then runs `tsc` |
| `bun run lint` | Runs ESLint |
| `bun run build` | Builds for production |

Set `NEXT_PUBLIC_SITE_URL` to the public address when you build. The canonical link and the share image use it, and fall back to `http://localhost:3000`.

## Where things are

- `components/sections/`: one file for each part of the page, in the order of `app/page.tsx`.
- `components/takt/`: the drawn app window, week grid and quick-add card.
- `lib/theme.ts`, `lib/color.ts`: takt's theme generator, ported from its `ui/theme.rs` and `ui/color.rs`. The colours reach CSS as `--t-*` properties.
- `lib/quick-add.ts`: a small reader for one-line events. It covers what the demos need, not everything the app reads.
- `lib/days.ts`: the demo week. The clock is fixed at Thursday 24 December 2026, 12:40, so the page looks the same for everyone.

## When takt has a new release

Update `VERSION`, `DOWNLOADS` and the tag in `lib/site.ts`. File sizes come from `gh release view <tag> --repo ravmax-rdl/takt`.

## License

[MIT](LICENSE)
