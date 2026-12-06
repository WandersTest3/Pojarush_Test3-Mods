# 11. What mods can do, and how

The whole picture on one page: how a mod works, everything the API lets one do today, and the shortest way to do each
thing. Every row links to the page with the detail. Anything not listed here is not available; the honest list is
[page 9](09-limits-and-needs.md).

## How a mod works

1. The game is **Horizon**, a Minecraft Java 26.3 client written in Rust. Fabric, Forge and NeoForge `.jar` files do not run
   in it. Its mods are `.hmod` files: a zip with a `horizon-mod.toml` manifest.
2. A **content mod** has no code. It adds blocks, items, recipes, loot, tags, textures and names from files in `data/` and
   `assets/`. The game reads it once when it starts.
3. A **code mod** is Rust compiled to WebAssembly (`mod.wasm`). It runs in a sandbox and can only use the interfaces its
   manifest lists in `capabilities`. The player sees those as "May ..." lines before turning it on.
4. The game calls the mod's **hooks**: `tick` (20 times a second, in a world), `frame` (every drawn frame), commands, chat and
   input events. The mod answers by calling API functions: draw, show, run, save, read.
5. Every API function has a **level**. A mod needs the level of the newest function it calls; a game that is older refuses
   it with "update Horizon". Pojarush 2.1.9 serves level 21.
6. Code mods run on the 64-bit APK only. Content mods run on both.

More: [concepts](01-concepts.md), [manifest and capabilities](03-manifest.md).

## What you can make

### With no code (content mod)

| You want | How | Detail |
|---|---|---|
| A new block | `data/<id>/horizon/block/<name>.json` copies a vanilla block and overrides numbers; add a blockstate, a model, a texture and a name | [page 5](05-content-mods.md) |
| A new item | `data/<id>/horizon/item/<name>.json` copies a vanilla item; add an item definition and a name | [page 5](05-content-mods.md) |
| Recipes and drops | `data/<id>/recipe/` and `data/<id>/loot_table/` in the vanilla data-pack format | [page 5](05-content-mods.md) |
| Put your block in a vanilla group (mineable with a pickaxe, for example) | add to a vanilla or `c` tag in `data/minecraft/tags/` or `data/c/tags/` | [page 5](05-content-mods.md) |
| Your own structures in villages and other sets | worldgen JSON in your namespace plus `horizon:add_to` | [page 5](05-content-mods.md) |
| New terrain (Tectonic style): mountains, oceans, rivers, caves | capability `worldgen`; `data/minecraft/worldgen/noise_settings/`, `density_function/` | [page 5](05-content-mods.md) |
| New biomes (Biomes O' Plenty or Terralith style) with their colours, trees and plants | capability `worldgen`; `data/<id>/worldgen/biome/` plus `data/minecraft/dimension/overworld.json` | [page 5](05-content-mods.md) |
| Ores, trees, plants and caves in vanilla biomes, a taller world | capability `worldgen`; vanilla's feature, carver and `dimension_type` files | [page 5](05-content-mods.md) |
| Translated names | `assets/<id>/lang/<code>.json` | [page 5](05-content-mods.md) |

Not possible with files alone: behavior (machines, anything that reacts to use or ticks), redefining a vanilla block or item,
new dimensions, syncing registries in multiplayer. Custom menus need code (below).

### With code (code mod)

| You want | Capability | Functions | Level | Detail |
|---|---|---|---|---|
| Text in a screen corner | `hud` | `hud::set_panel`, `hud::clear` | 0 | [page 4](04-code-mods.md) |
| Shapes, sprites, bars, icons on the HUD | `render` | `render::set_hud`, `set_corner`, `text_width`, `gui_size` | 0 | [page 4](04-code-mods.md) |
| A HUD the player drags, scales or keeps over menus | `render` | `set_hud_drag`, `take_hud_drag`, `set_hud_scale`, `set_hud_always` | 7, 9 | [page 4](04-code-mods.md) |
| A minimap | `render` | `render::set_minimap` | 1 | [page 6](06-api-cheatsheet.md) |
| Distant terrain past the render distance | `render` | `render::set_far_terrain` | 7 | [page 6](06-api-cheatsheet.md) |
| Zoom, camera shake | `render` | `render::set_zoom`, `render::shake` | 0 | [page 4](04-code-mods.md) |
| Lines and boxes in the world (hitboxes, markers) | `render`, `game-read` | `render::set_world_shapes`, `hide_hitboxes`, `game::entities` | 13 | [page 4](04-code-mods.md) |
| 3D models and animations (GeckoLib style) | `render` | `render::spawn_model`, `play_animation`, `set_bone`, `attach_model` | 11 | [page 4](04-code-mods.md) |
| Parts, skin or cape of the local player | `render` | `hide_player_parts`, `player_skin`, `set_player_cape` | 11 | [page 4](04-code-mods.md) |
| Your own body in first person | `render` | `render::set_first_person_body`, `set_first_person_hand_hidden` | 17 | [page 4](04-code-mods.md) |
| First-person hand animations | `render` | `render::set_hand_animations` | 18 | [page 4](04-code-mods.md) |
| Size of the first-person arms | `render` | `render::set_hand_size` | 19 | [page 4](04-code-mods.md) |
| A key of its own (the player can rebind it) | `input` | `input::register_key`, `input::poll` | 0 | [page 4](04-code-mods.md) |
| The mouse wheel, the use button on its own items | `input` | `claim_wheel`, `claim_items` | 0 | [page 4](04-code-mods.md) |
| Read movement and click keys, clicks per second | `input` | `input::mapping`, `clicks_per_second` | 0 | [page 6](06-api-cheatsheet.md) |
| Read the inventory, swap into the off hand, open or close the inventory, pick a hotbar slot | `input` | `inventory`, `swap_offhand`, `current_screen`, `open_inventory`, `close_inventory`, `select_hotbar`, `swap_hands` | 14 to 16 | [page 4](04-code-mods.md) |
| A settings page in Options > Mods, with toggles, sliders and buttons | `ui` | `ui::set_settings_v3`, `set_slider`, `set_resets`, `language` | 8, 12 | [page 4](04-code-mods.md) |
| Your own screens | `ui` | `ui::open_screen_v3` | 12 | [page 4](04-code-mods.md) |
| A title-screen button, a button in Video Settings, the mod list | `ui` | `set_title_button`, `set_video_button`, `open_mod_list` | 11 | [page 6](06-api-cheatsheet.md) |
| Shader pack shortcuts (list, pick, reload, open options) | `ui` | `ui::shader_packs`, `set_shader_pack`, `open_shader_options`, `reload_shader_pack` | 10 | [page 6](06-api-cheatsheet.md) |
| Save settings | `storage` | `storage::get`, `set`, `delete` | 0 | [page 4](04-code-mods.md) |
| Commands of your own (`/name`) | none | `Registration::command("name")` | 0 | [page 4](04-code-mods.md) |
| Run vanilla commands as the player | `command` | `command::run`, `run_quiet` | 0, 3 | [page 4](04-code-mods.md) |
| Messages only the player sees | `chat` | `chat::show` | 0 | [page 6](06-api-cheatsheet.md) |
| Read position, health, food, dimension, time, the block under the crosshair | `game-read` | `game::get_player`, `get_clock`, `raycast` | 0, 2 | [page 6](06-api-cheatsheet.md) |
| Recipe and item panels (a recipe viewer) | `recipes` | `recipes::all`, `items`, `known`, `place`, `give`; `browser::*` | 5, 6 | [page 6](06-api-cheatsheet.md) |
| Players and blocks on a server | `players`, `world` | `players::*`, `world::get_block`, `set_blocks` | 1, 4 | experimental server mods: [page 4](04-code-mods.md) |
| A menu of its own, drawn freely, also in place of the main menu | `ui`, `render`, `input` | `ui::open_canvas`, `input::poll_pointer`, `input::cursor`, `render::set_hud` | 20 | [page 4](04-code-mods.md) |
| A video settings menu, performance presets (Sodium / Exordium style options) | `settings` | `settings::option_keys`, `get_option`, `set_option` | 20 | [page 4](04-code-mods.md) |
| Sounds, the mod's own included | `sound` | `sound::play`, `play_at` | 20 | [page 4](04-code-mods.md) |
| The player's status effects | `game-read` | `game::effects` | 20 | [page 6](06-api-cheatsheet.md) |
| A log line for debugging | none | `log::write` | 0 | [page 1](01-concepts.md) |

`render`, `input`, `ui` and `recipes` are experimental: also list them in `experimental = [...]` in the manifest, or the mod
is refused. The exact signature of every function is in [page 6](06-api-cheatsheet.md).

### Mods already made

Reading one is the quickest way to learn a pattern. All are in the launcher repository, folder `horizon/mods/`. Since Pojarush 2.1.6, `pojarush-zoom`, `pojarush-fps`, `pojarush-modmenu` and `pojarush-shaders` are part of the launcher: they always run, are left out of the Mods list, and the FPS counter and Zoom are set in the launcher's Graphics page. A copy of one of them in `horizon-mods/` is removed.

| Mod | Shows |
|---|---|
| `pojarush-zoom` | a key, the mouse wheel, camera zoom, a settings page |
| `pojarush-autototem` | inventory reading, off-hand swap, timed state machine, HUD counter |
| `pojarush-fps` | a HUD text that can be dragged and scaled |
| `pojarush-modmenu` | entity widgets, columns, a title-screen button |
| `pojarush-shaders` | shader pack shortcuts, a Video Settings button |
| `pojarush-3dskinlayers` | models built in code and attached to the player |
| `pojarush-geckodemo` | GeckoLib-style models and animations |
| `pojarush-firstperson` | your own body in first person |
| `pojarush-punchy` (PR Punshi) | first-person hand animations with a strength for each |
| `combat-hitboxes` | shapes in the world, reading entities |
| `pojarush-lib` | a helper crate: config, settings pages, translations, keys, HUD panel |

## How to make one

### Without a computer

1. Copy the `template/` folder of the launcher's `toolchain/` directory
   (https://github.com/WandersTest3/Pojarush_Test3/tree/main/toolchain) into a new GitHub repository, with its `.github` folder.
2. Edit `horizon-mod.toml` (`id`, `name`, `description`, `authors`), the `name` in `Cargo.toml` (it matches the `id`) and
   `src/lib.rs`.
3. Commit. The **Build mod** workflow builds, tests and checks the mod, and keeps the `.hmod` as an artifact.
4. Put the `.hmod` in `Pojarush_Test3/horizon/game/horizon-mods/` or import it on the launcher's Packs page.

The first run installs the tool and takes several minutes.

### On a computer

```sh
rustup target add wasm32-unknown-unknown
git clone https://github.com/WandersTest3/Pojarush_Test3
sh Pojarush_Test3/toolchain/install.sh
cargo horizon-mod new my-mod --template code
cd my-mod
cargo horizon-mod build
cargo horizon-mod test
cargo horizon-mod check target/horizon-mod/my_mod.hmod
```

`--template content` makes a content mod. Full steps: [page 2](02-setup-and-workflow.md).

### The smallest code mod

This is [`../examples/hello-command`](../examples/hello-command), built, checked and tested with `cargo horizon-mod`:

```rust
use horizon_mod_sdk::{Mod, Registration, chat};

struct Hello {
    greeted: u32,
}

impl Mod for Hello {
    fn init() -> Result<(Self, Registration), String> {
        Ok((Hello { greeted: 0 }, Registration::new().command("hello").command("hellocount")))
    }

    fn command(&mut self, name: &str, args: &str) -> Result<Option<String>, String> {
        match name {
            "hello" => {
                self.greeted += 1;
                let who = if args.trim().is_empty() { "world" } else { args.trim() };
                chat::show(&format!("Hello, {who}!"));
                Ok(None)
            }
            "hellocount" => Ok(Some(format!("Greeted {} time(s)", self.greeted))),
            _ => Err("Unknown command".into()),
        }
    }
}

horizon_mod_sdk::export_mod!(Hello);
```

### Then

1. Test what the sandbox can prove with `cargo horizon-mod test` (commands, ticks, chat, HUD panels). Keys, settings pages and
   drawing need the game on a phone.
2. Put the `.hmod` on the phone and read `logs/latest.log`: a mod's lines read `[mod <id>] message`.
3. Raise `version` on every release (last digit first: 1.0.0, 1.0.1, 1.0.2).
4. Send it to this site: [publishing](08-publishing.md).

## What mods cannot do

- Run Java mods, use mixins or native mods (`.hnmod`) in the app.
- Supply shader code, touch files or the network, or use threads from a code mod.
- Add mobs with AI, machines, custom container screens or blocks with behavior.
- Play sounds from code, read potion effects, durability or the scoreboard.
- Run code mods on the 32-bit APK.

The full list with status and how to ask for a missing function: [page 9](09-limits-and-needs.md).

## Where to go next

| You are | Read |
|---|---|
| Making a first mod | [2. Setup and workflow](02-setup-and-workflow.md), then [4. Code mods](04-code-mods.md) or [5. Content mods](05-content-mods.md) |
| Porting a Java mod | [7. Porting](07-porting.md) |
| An AI assistant | [10. AI playbook](10-ai-playbook.md) |
| Looking for an exact function | [6. API cheat sheet](06-api-cheatsheet.md) |
