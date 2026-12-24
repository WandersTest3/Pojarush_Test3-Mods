# Pojarush Mods has moved

The site, the tutorials and the examples are now in the launcher's repository:

- **Site:** https://wanderstest3.github.io/Pojarush_Test3/
- **Mod tutorials and examples:** https://github.com/WandersTest3/Pojarush_Test3/tree/main/docs/mods
- **How the site works:** https://github.com/WandersTest3/Pojarush_Test3/tree/main/site

## What stays here

| What | Why |
|---|---|
| `.github/workflows/site.yml` | The old address leads to the new one and keeps a copy of `index.json` for launchers up to 3.0.2 |
| `worker/`, `wrangler.toml` | The Cloudflare Worker of the GitHub sign-in is published from here |
| `sdk/` | A light copy (MIT) of the SDK of Pojarush's API, for mods that take it by git |
| Releases | Files published before the move |

Don't delete this repository or turn its Pages off: signing in and older launchers depend on them.

Send mods and HUDs on the site. Pull requests here are no longer read.
