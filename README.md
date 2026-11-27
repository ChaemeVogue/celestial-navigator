# Celestial Navigator

A blink comparator for the NASA Space Apps "Planet X and SPHEREx" challenge. Pick a star
on a sky chart or type any coordinates, then flip between SPHEREx's photos of that patch
of sky, taken months apart, and look for anything that moves or changes brightness. It's
the modern version of the comparator Clyde Tombaugh used to find Pluto in 1930.

SPHEREx is a NASA space telescope, launched in March 2025, that photographs the whole sky
in infrared light about every six months.

![The landing page: a whole-sky chart with the ecliptic, the Milky Way, the planets and every target](docs/images/dome.jpg)

## Run it on your computer

You need [Node.js](https://nodejs.org) 20.19 or newer. In the project folder:

```bash
npm install
```

```bash
npm run dev
```

Then open http://localhost:5173. All 19 pre-loaded targets, Blink and Difference work
straight away. To type in your own coordinates or use the Spectral view, see
[Turn on every feature](#turn-on-every-feature).

## What you can do

- **Pick a target** from the dropdown or by clicking a star on the sky chart. The chart
  shows the ecliptic (the path planets and asteroids travel along), the Milky Way, and
  the Sun, Moon and planets for any date since SPHEREx launched (press Play to watch
  them move).
- **Enter coordinates** in degrees (`269.446 +4.768`) or hours, minutes and seconds
  (`08h55m10.831s -7d14m42.53s`) to look anywhere in the sky. New spots take about two
  minutes to download from NASA the first time.
- **Blink** between passes. A pass is one of SPHEREx's visits to that spot, about six
  months apart. The passes start playing by themselves; pause, or step with ◀ ▶ or the
  arrow keys. You can show the colour image or one detector on its own: D1, D3 and D6
  each see a different colour of infrared light. Try D1 then D6 on the Pillars of
  Creation (M16) and the pillar appears.
- **Difference**: pick two passes and a detector, then press **Show difference**. Things
  that didn't move turn black; something that moves shows as amber (before) next to blue
  (after).
- **Spectral**: maps made from all 102 colours SPHEREx sees: one of all the light
  together, and ones showing where there's carbon-rich dust, water ice, CO₂ ice and CO
  ice.
- **Share a view.** Copy the link from the address bar and it opens straight to what
  you're looking at, e.g. http://localhost:5173/?target=m45 (the Pleiades) or
  http://localhost:5173/?ra=133.79513&dec=-7.24515 (any coordinates).

## Targets

19 targets are pre-loaded with real SPHEREx data, so they open instantly.

- **Challenge test targets:** Barnard's Star, Epsilon Indi B, WISE 0855, RW Aurigae,
  R Draconis
- **Showcase:** Kapteyn's Star, Luhman 16, Pinwheel Galaxy (M101), Sombrero Galaxy
  (M104), Pleiades (M45), Crab Nebula (M1), Pillars of Creation (M16), Horsehead Nebula,
  Rho Ophiuchi Cloud, Tarantula Nebula, Ring Nebula (M57), Galactic Centre, Omega
  Centauri, Whirlpool Galaxy (M51)

## A tour: which target shows what

New to the app? These show each tool at its best. The pictures below are made from the
same images the app uses.

| Try this               | With                         | What to look for                                                      |
| ---------------------- | ---------------------------- | --------------------------------------------------------------------- |
| Barnard's Star         | Blink, then Difference in D6 | a star that moves: the fastest in our sky                             |
| Pinwheel Galaxy (M101) | Difference                   | nothing at all, which is the point: galaxies don't move               |
| Pillars of Creation    | Blink with D1, then D6       | the pillar is invisible at short wavelengths and appears at long ones |
| Pillars of Creation    | Spectral → Carbon            | carbon-rich dust along the pillar                                     |
| RW Aurigae             | Difference in D6             | a star that dims without moving                                       |
| R Draconis             | Difference in D6             | what a too-bright star looks like (a false alarm)                     |

### Movement: Barnard's Star

Barnard's Star crosses the sky faster than any other star. Between SPHEREx's August 2025
and March 2026 passes it moved a tiny bit north, about two pixels. Blink the passes and
watch it step; it's subtle at full size, and D6 shows it best.

The **Difference** view makes it obvious. Pick Pass I and Pass II and detector D6, then
press **Show difference**. The star leaves an **amber** crescent where it was and a
**blue** one where it is now. The step from amber to blue is the direction it travelled.

<p>
  <img src="docs/images/barnard-blink-zoom.gif" width="320" alt="Barnard's Star blinking between two passes, stepping north">
  <img src="docs/images/barnard-difference.png" width="320" alt="Difference plate of Barnard's Star: amber below, blue above">
</p>

### Nothing moves: the Pinwheel Galaxy

The opposite case is just as useful. The Pinwheel Galaxy is 21 million light years away,
so nothing in the picture moves between passes, and its difference is black apart from
faint speckle.
That's what the Difference view is for: everything that didn't move disappears, so
something that moves stands out.

<p>
  <img src="docs/images/m101-blink.gif" width="320" alt="The Pinwheel Galaxy blinking through three passes with no change">
  <img src="docs/images/m101-difference.png" width="320" alt="Difference plate of the Pinwheel Galaxy: almost entirely black">
</p>

### Brightness, not movement: RW Aurigae and R Draconis

A colour on its own, with no partner, means a change in brightness: **amber alone** got
dimmer, **blue alone** got brighter. RW Aurigae is a young star whose brightness changes.
In D6 it comes out mostly amber: it was about a quarter fainter in February 2026 than in
September 2025.

R Draconis is a giant star that brightens and fades over about eight months, so it does
change. But its centre is too bright for SPHEREx's camera to measure, so NASA's data
marks those pixels as unusable and leaves a hole. We chose to fill
that hole with one flat colour, so it doesn't show as a black gap. The filled circle is a
slightly different size in each pass, so the difference shows a ring around it. Read it
as "something changed here, but the middle can't be trusted". It's a good example of a
false alarm.

<p>
  <img src="docs/images/rwaur-difference-d6.png" width="320" alt="Difference plate of RW Aurigae in D6: mostly amber around the star">
  <img src="docs/images/rdra-difference.png" width="320" alt="Difference plate of R Draconis: a ring around a filled-in centre">
</p>

### Wavelengths: the Pillars of Creation

Each detector sees a different colour of infrared light, from D1 (shortest wavelength)
to D6 (longest). Open the Pillars of Creation (M16) and switch from D1 to D6. In D1
there are only a few stars; in D6 a crowd of stars and the pillar itself appear. Longer
infrared light shines through dust and picks up the glow of warm dust itself.

![The Pillars of Creation in D1, D3 and D6: the pillar only appears in D6](docs/images/m16-bands.png)

Each detector's wavelength, in micrometres (µm, a thousandth of a millimetre):

- **D1:** about 0.9 µm, just beyond the red our eyes can see
- **D3:** about 2.0 µm
- **D6:** about 4.7 µm, where warm dust glows

### Chemistry: the Spectral view on the Pillars

The Spectral view uses all 102 of SPHEREx's colours. On the Pillars of Creation, choose
**Carbon**: tiny carbon-rich dust grains glow where starlight warms them, and they light
up along the pillar. Then try the ice maps. These maps are hints, not confirmed
detections.

![Spectral view of the Pillars of Creation, carbon map](docs/images/m16-spectral-carbon.jpg)

The Spectral view needs the `science service` running; see
[Turn on every feature](#turn-on-every-feature).

## More places to try

Famous objects that aren't pre-loaded. Copy the coordinates into the box under the sky
chart on the landing page, or just open the link. Each one takes about two minutes to
download the first time, then opens instantly whenever you come back to it. These need
the `sky download` program running; see [Turn on every feature](#turn-on-every-feature).

| Object                 | Why it's interesting                                     | Paste this          | Or open                                         |
| ---------------------- | -------------------------------------------------------- | ------------------- | ----------------------------------------------- |
| Mira                   | the original variable star: huge change between passes   | `34.8366 -2.9776`   | http://localhost:5173/?ra=34.8366&dec=-2.9776   |
| Groombridge 1830       | a fast-moving star: amber-then-blue in Difference, D6    | `178.2814 37.6767`  | http://localhost:5173/?ra=178.2814&dec=37.6767  |
| 61 Cygni               | the first star to have its distance measured; moves fast | `316.7633 38.7729`  | http://localhost:5173/?ra=316.7633&dec=38.7729  |
| Lacaille 9352          | another fast-moving star                                 | `346.5271 -35.8434` | http://localhost:5173/?ra=346.5271&dec=-35.8434 |
| Andromeda Galaxy (M31) | our nearest big galaxy (nothing should move)             | `10.6847 41.2687`   | http://localhost:5173/?ra=10.6847&dec=41.2687   |
| Orion Nebula (M42)     | the nearest big star nursery                             | `83.8187 -5.3897`   | http://localhost:5173/?ra=83.8187&dec=-5.3897   |
| Eta Carinae            | a huge, unstable star in a glowing cloud                 | `161.2650 -59.6850` | http://localhost:5173/?ra=161.2650&dec=-59.6850 |
| Dumbbell Nebula (M27)  | a shell of gas thrown off by a dying star                | `299.9016 22.7212`  | http://localhost:5173/?ra=299.9016&dec=22.7212  |
| 47 Tucanae             | a dense ball of old stars, four passes                   | `6.0236 -72.0813`   | http://localhost:5173/?ra=6.0236&dec=-72.0813   |
| Trifid Nebula (M20)    | right on the ecliptic: asteroids could pass through      | `270.6750 -22.9710` | http://localhost:5173/?ra=270.6750&dec=-22.9710 |

<p>
  <img src="docs/images/mira-difference.png" width="320" alt="Difference plate of Mira in D6: a large amber disc, much dimmer in January 2026">
  <img src="docs/images/groombridge-difference.png" width="320" alt="Difference plate of Groombridge 1830 in D6: amber and blue side by side">
</p>

**For developers:**

- The fast-moving stars are given at their 2026 positions, not their catalogue (J2000)
  ones, since they've moved arcminutes since then.
- Spots near the north ecliptic pole (such as the Cat's Eye Nebula) don't work yet; see
  [Known limits](#known-limits-and-whats-next).

## Turn on every feature

Typing in new coordinates and the Spectral view each need a small Python program running
alongside the app:

- `sky download` lets you look at any coordinates you type in. Without it, only the 19
  pre-loaded targets work: typing coordinates anywhere else opens a page saying the
  spot can't be downloaded, with the command to start `sky download`.
- `science service` makes the Spectral maps. Without it, the Spectral button shows no
  map, just a message saying the science service isn't running and how to start it.

Blink and Difference on the pre-loaded targets always work, with or without these.

**Set up once**, from the project folder. You need Python 3.9 to 3.12 (macOS comes with
3.9):

```bash
python3 -m venv pipeline/.venv
```

```bash
pipeline/.venv/bin/pip install -r pipeline/requirements.txt
```

```bash
python3 -m venv .venv-science
```

```bash
.venv-science/bin/pip install -r science/requirements-py39.txt
```

On Python 3.11 or newer you can install `science/requirements.txt` instead of the last
file, for newer versions of its libraries.

**Run**, each in its own terminal window, alongside `npm run dev`:

```bash
pipeline/.venv/bin/python pipeline/server.py
```

```bash
.venv-science/bin/python science/server.py
```

The first Spectral map for a place takes up to a minute; after that it's instant.

**For developers:**

- `sky download` runs on port 8000 and `science service` on port 8001. The Vite dev
  server forwards `/api` and `/media` to 8000 and `/science` to 8001, so there's no CORS
  setup.

## How it works

1. **Download.** We fetch SPHEREx's photos of a spot from NASA's IRSA archive.
2. **Process.** The photos are grouped into passes, turned so north is up, combined into
   one clean image per pass, and saved as pictures. The 19 pre-loaded targets were done
   ahead of time; new coordinates are done while you wait.
3. **Show.** The website loads those pictures and lets you blink, compare and explore
   them. The Spectral maps come from SPHEREx's all-sky map of all 102 colours.

The full technical flow, data shapes and file map are in
[For developers](#for-developers) below.

## Things to know

- **The pictures look soft when enlarged.** Each one is 116 pixels across: that's the
  real sharpness of SPHEREx's camera, not a bug.
- **Colours stand in for infrared.** Our eyes can't see infrared, so D1, D3 and D6 are
  shown as blue, cream and amber (chosen to work for colour-blind viewers).
- **Spectral maps don't change between passes.** They're built from every visit stacked
  together.
- **Some passes are short visits**: a brief extra look, sometimes missing a detector.

## Known limits and what's next

- **No automatic mover finding yet.** You spot movers by eye. Doing it automatically is
  harder than it sounds: bright stars leave false alarms in every difference.
- Spots near the north ecliptic pole don't work yet: SPHEREx's released photos there are
  in different detectors from the ones we use.
- Ideas: flip through the single photos within a pass (where fast asteroids show up), a
  known-asteroid demo, and showing star catalogues (Gaia) on top of the picture.

**For developers:**

- Why mover detection is hard is in [docs/spherex-findings.md](docs/spherex-findings.md).
- The Python programs are local demos only (no authentication or disk limit).

## For developers

### Commands

| Command          | What it does                                 |
| ---------------- | -------------------------------------------- |
| `npm run dev`    | dev server on port 5173                      |
| `npm test`       | unit tests (Vitest)                          |
| `npm run build`  | type-check and production build into `dist/` |
| `npm run lint`   | oxlint                                       |
| `npm run format` | Prettier                                     |

Before committing: `npm test && npm run build && npm run lint`. Processing a new
pre-loaded target and scouting a spot's coverage are covered in
[pipeline/README.md](pipeline/README.md).

### Architecture

```
IRSA archive (NASA/IPAC)
   │  FITS cutouts per exposure, detectors D1, D3, D6
   ▼
pipeline/  (Python)       group into passes → align north-up → combine → stretch → PNG
   │                      pre-loaded targets: run ahead of time into src/api/mock/ and public/mock/
   │                      new coordinates: pipeline/server.py runs it on request (port 8000)
   ▼
src/api/client.ts         loads targets and passes (bundled mock data, or /api)
src/api/science.ts        loads spectral maps from science/server.py (port 8001,
   │                      SPHEREx all-sky cube, 102 channels)
   ▼
src/hooks/useExplorer.ts  app state: targets, selection, passes, pass index, play, band
   ▼
src/components/           what you see
```

The data shapes are defined in [`src/api/types.ts`](src/api/types.ts), with real examples
in `src/api/mock/`:

```
GET /api/targets              -> Target[]          id, messier, name, kind, ra, dec
GET /api/targets/:id/passes   -> PassesResponse    passes[] (label, date, imageUrl,
                                                   bandImageUrls, short), candidates[]
GET /api/colour-key           -> ColourKeyEntry[]  band, colour, label, wavelength
```

- Pre-loaded targets read these from bundled files (`VITE_USE_MOCKS=true` in `.env`);
  set it to `false` to fetch them from a server instead.
- The sky download endpoints (`/api/status`, `/api/scout`, `/api/passes?ra=&dec=`) and
  the science endpoint (`/science/extract`) are documented in
  [docs/backend-notes.md](docs/backend-notes.md).
- If you change a shape, update `types.ts`, the mock JSON, `pipeline/to_app.py` and
  `docs/backend-notes.md` together.

### Code tour

| Path                                 | What it does                                                                          |
| ------------------------------------ | ------------------------------------------------------------------------------------- |
| `src/App.tsx`                        | page layout; picks the active view and band, preloads images                          |
| `src/hooks/useExplorer.ts`           | the main state: targets, selection, passes, pass index, play loop, band               |
| `src/hooks/useUrlState.ts`           | keeps `?target=` / `?ra=&dec=` in sync with the screen                                |
| `src/api/client.ts`                  | mock/real switch, fetch helpers, image URL resolving                                  |
| `src/components/DomeHero.tsx`        | landing page: sky chart, coordinate entry, planets date slider                        |
| `src/components/SkyChart.tsx`        | whole-sky Hammer projection with ecliptic, Milky Way, planets and targets             |
| `src/components/UnchartedSpot.tsx`   | scout and fetch flow for new coordinates                                              |
| `src/components/SkyPlate.tsx`        | the image, overlays (grid, compass, scale bar, badges) and candidate marks            |
| `src/components/ViewSwitch.tsx`      | Blink · Difference · Spectral                                                         |
| `src/components/TimelinePanel.tsx`   | pass list, ◀ Play ▶, arrow keys                                                       |
| `src/components/DifferencePanel.tsx` | choose two passes and a detector to subtract                                          |
| `src/components/SpectralPanel.tsx`   | choose a spectral map; explanation and legend                                         |
| `src/components/StorySection.tsx`    | the short story cards below the instrument                                            |
| `src/utils/`                         | pure logic with tests: sky maths, coordinates, planets, differences, spectral drawing |
| `src/styles/tokens.css`              | colours, fonts and spacing; change the look here first                                |
| `pipeline/`                          | IRSA query → download → process → app files; scout; sky download server; report       |
| `science/`                           | science service: spectral and molecule maps from the all-sky cube                     |

Conventions: strict TypeScript, plain CSS with tokens (no UI library), one CSS file per
component, Prettier and oxlint must pass, pure logic goes in `src/utils/` with tests.

### Processing decisions and gotchas

- Each picture shows a square of sky 0.1° across. We download a bigger 0.15° square,
  because turning each photo so north is up would otherwise leave empty corners.
- Passes split at gaps of more than 30 days; under 20 exposures or 3 days is a short
  visit. One brightness stretch per target, so passes don't flicker.
- IRSA refuses a few downloads (HTTP 503) on most runs. The pipeline retries; rerun if
  needed. Raw data is 0.6–0.8 GB per target and lives in git-ignored `pipeline/data/`.
- Pre-loaded targets are processed ahead of time, since IRSA's query can take a minute
  and a few downloads fail on most runs. New coordinates run as background jobs that
  the app checks on until they're done.
- Saturated star cores are flagged in every exposure; we fill each hole with one flat
  value (why R Draconis shows a ring in Difference).

## Final Notes

- Super Intelligence was used for coding, debugging, and troubleshooting

## More docs

- [docs/backend-notes.md](docs/backend-notes.md): data shapes, sky download server and
  science service in detail
- [docs/spherex-findings.md](docs/spherex-findings.md): what the real data taught us
- [pipeline/README.md](pipeline/README.md): running the Python pipeline and scout
- [plan.md](plan.md): the original front-end plan
- `docs/reference/`: the challenge brief and the IRSA notebook the query came from
