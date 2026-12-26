# Pojarush Mods, the site

Where people share mods and HUDs for Pojarush: https://wanderstest3.github.io/Pojarush_Test3-Mods/. It has no server of its own:
GitHub Pages shows it, GitHub Actions does the work and GitHub releases hold the files.

| Where | What |
|---|---|
| `site/public/` | The pages, scripts, styles and `config.json` (limits, categories, launchers, Pojarush versions) |
| `site/scripts/submissions.py` | The bot: publishes, edits and deletes |
| `site/scripts/build_site.py` | Builds the site from the pages, the guide (`docs/`) and the data |
| `site/inspector/` | The program that checks a `.hmod` with the game's own code |
| Branch `site-data` | What was published: one `.json` for each mod and HUD, and their images |
| Release `site-files` | The `.hmod`, `.json` and `.zip` people download, and the inspector |
| `.github/workflows/site.yml` | Runs the bot, builds and publishes, all in one run |
| `.github/workflows/site-inspector.yml` | Builds the inspector, with the code of [Pojarush_Test3](https://github.com/WandersTest3/Pojarush_Test3) |

## What happens when someone sends something

1. The site puts the files in the person's own public repository, `pojarush-uploads`, and opens an issue here titled
   `[site] ...` with what they asked for. A deletion or a change of text has no files, so it is only the issue.
2. The **Site** workflow starts with the issue. The bot checks that the author owns what they are changing and that the files are
   valid, saves the data in `site-data`, answers in the issue and closes it. Then the site is built and published.
3. Meanwhile the page follows the issue and then `state.json`, which lists the requests the published site already has. That is
   how it knows the exact moment to say "it is on the site".

Each run handles every open request. If GitHub drops a waiting run, or a run fails, the next one picks up what is left, and one
runs every three hours anyway. The page never waits forever: after a few minutes it says what is late and that nothing has to be
sent again.

Issues are used because GitHub stopped running `pull_request_target` workflows in public repositories in December 2026, which is
how the site received files before.

The Pojarush launcher sends HUDs the same way. The player signs in at `launcher-login.html`, which gives the sign-in back to
the launcher closed with a key that only that launcher has. Each person can have `maxHudsPerPerson` HUDs (`config.json`): the
bot refuses one more, and an update is always welcome.

## Setting it up

1. **Pages:** Settings > Pages > Source: **GitHub Actions**. Then Actions > **Site** > Run workflow.
2. **Sign-in:** a GitHub OAuth app whose callback is `callback.html` of the site, and the Cloudflare Worker in `worker/`, which
   Cloudflare publishes from this repository on every push. Its `CLIENT_SECRET` is kept in Cloudflare. Its `/status` page must
   say `"secret_set": true`.
3. **Inspector:** Actions > **Site inspector** > Run workflow, once. Later it is built again every week, with the launcher's
   current code.

## Taking something down

Delete its file in `registry/` (or `registry/huds/`) in the `site-data` branch and run the **Site** workflow. To make launchers
refuse a mod too, add it to `registry/revoked.json`:

```json
[{ "id": "mod_id", "reason": "Why", "date": "2026-12-24" }]
```

With `"sha256"`, only that file is refused.

## Working on it

```sh
git clone --depth 1 -b site-data https://github.com/WandersTest3/Pojarush_Test3-Mods site-data
SITE_DATA=site-data python3 site/scripts/build_site.py _site
python3 -m http.server -d _site
python3 site/scripts/test_submissions.py
```

The fonts Pixelify Sans and Onest are under the SIL Open Font License (`site/public/assets/fonts/`).
