# The Glass Below

An original English-language RPG for phones, tablets and desktop browsers. Strict TypeScript, Vite, WebGL and Canvas 2D. No accounts or game server.

[Play The Glass Below](https://girianshiido.github.io/the-glass-below/)

## Chapter I — The Borrowed Light

Kael reaches Greyhaven with a letter he does not remember receiving. The village is losing its memories; the abandoned glassworks may be keeping them.

- An illustrated title screen with **New Game**, **Continue** and **Settings**.
- Kael begins alone. Elara's road commission opens the glassworks investigation; Lys joins through dialogue after the furnace encounter.
- Greyhaven includes Elder Elara, Mara's inn and Tovin's provisions. Dialogue and a journal track the chapter through its final report.
- Greyhaven, Old Pine Road, the glassworks and the crypts form a connected journey. All four regions use first-person 3D exploration, with distant scenery, broad village squares, forest clearings and large furnace and crypt halls. The compact village has a circular fountain with animated water, benches, planters, textured masonry, glazed windows, brick chimneys and small hanging pictograms. Low mist drifts through the outdoor scene. The trail has soft, uneven earth/grass banks, and tree canopies stay clear of the walkable path. Exterior lighting is fixed in the world; it does not follow the camera. The eastern village gate opens visibly; village and road share one outdoor scene, so walking through the gate has no fade or camera jump. Doors and stairs connect the remaining regions on foot. The regional map is an orientation aid, without fast travel.
- Elara and Lys appear as illustrated full-body characters in the 3D world. Mara and Tovin remain inside their inn and shop: reach their doorstep and walk forward again to open original illustrated interiors with service menus. Leaving returns to the same doorstep. Kael and Lys have portraits in the party interface.
- Shared party XP and levels up to 24. Stats and skill power increase with level; Lys joins at the party's current level. Current HP and MP carry over between fights. Each level gained restores 5% of maximum HP and MP, rounded down, to living party members.
- Buy a tempered weapon, protective leather or a frostglass charm. Their attack, HP, defence and spell bonuses are applied in combat. Healing tonics restore 80 HP. Rest at the Greyhaven inn or Neris’s boathouse in Saltreach for 5 shards to recover both HP and MP. The crypt spring offers one full recovery.
- Automatic attacks, manual Fracture, Frost Shard and Mending Seal; tactical pause queues one order per hero, with ×1 / ×2 speed. Spell costs and current power are visible in their descriptions.
- Compact responsive skill buttons show icons, names and MP costs; detailed descriptions and shortcuts remain in tooltips and the party sheet.
- Animated blade strokes, impact ripples, a gathering frost sigil with converging shards, and healing rings with rising motes. Effects freeze with tactical pause and respect reduced motion.
- Seven original music loops: title, village, road, estuary, crypt exploration, battle and boss. All are rendered with **FluidSynth + MuseScore General HQ**, stereo 48 kHz, in **OGG and AAC**. Sixteen sound effects, including six soft, alternating stone/earth footsteps, independent volume levels, global mute and background suspension remain supported.
- A permanent **Check for updates** menu button. A downloaded version is activated only through **Apply update**.

### Start or resume

Choose **New Game** to begin the new story. **Continue** preserves existing saves, including the earlier crypt-only prototype; starting a new journey asks before replacing progress. Save export/import remains available from Settings. All dialogue, progression, equipment, patrols and location state are saved automatically.

The chapter has a complete quest route: clear the road, optionally report to Elara, investigate the furnace, recruit Lys, recover the copper key, open the crypt gate, defeat the Warden and return the memory prism to Greyhaven. The region remains explorable after the ending.

![Greyhaven revised](docs/village-revised.jpg)

![Inside the shop](docs/shop-interior.jpg)

![Inside the glassworks](docs/world-glassworks.jpg)

The annealing wing opens off the west side of the glassworks. Recover the courier's ledger **or** light both burners to unlock the kiln stairs once Lys has joined. Doing both opens a service route from the east burner to the north-west side of the hall. Both doorways connect to the glassworks as a continuous interior. Bring the ledger to Elara for a permanent party mana bonus.

## Chapter II — The Drowned Bell

After returning the memory prism, speak to Elder Elara. The gated bridge off Old Pine Road crosses the inlet and joins the causeway to Saltreach, a hamlet linked by causeways, wharves and a bell tower. Meet Neris inside her boathouse. At high water the floating walkway leads to the bonded warehouse, where the freight register records the bell code. At low water the stairhead opens the Drowned Lock, where the code sets the relay and releases the bridge. The culvert can be unbolted from below to connect the two areas at low water. Find and return Neris’s signal lantern for a reward. Unbolt the tower door from inside to open the return route after facing the Keeper. Existing saves retain their equipment, discoveries and story progress.

Lys stays with Kael through the Drowned Lock. The opening of Chapter III includes a solo expedition along the lower quay and Neris joining the party. Her Breakwater halves one incoming strike. Hook Feint deals damage and increases the next Fracture's damage by 50%. The new estuary score is rendered from MIDI with FluidSynth and MuseScore General HQ, in OGG and AAC.

Armoured enemies take reduced damage until Fracture breaks their shell. Some wraiths alternate ordinary attacks and a clearly marked riposte stance. Interrupting a riposte inflicts immediate damage on the caster.

## Chapter III · The River of Names

After Neris joins, take her ferry from the east jetty at Saltreach to Mudlark Reach. Follow the embankment to the hoist and raise the grille to enter the Weir Archive. The Keeper of Names alternates sweeping attacks with a riposte stance. Beyond it lies the barge’s destination and a clue from Lys. An optional mail bundle from the southern inlet can be delivered at Neris’s boathouse. The ferry runs in both directions, and the party carries its current HP and MP across the river.

## Chapter IV · The White Pilings

After reading the register in the Weir Archive, follow the passage north from the witness room to the canal skiff. It lands near Lys’s camp. Two causeways lead to the counterweights that lift the siphon station's grille. The Undertow Warden alternates a targeted Anchor Blow with a party-wide Undertow. Fracture interrupts the first, and Neris’s Breakwater softens the second. The camp offers a paid rest and the skiff runs both ways.

## Chapter V · The Unwritten Names

After hearing the witness cylinder at White Pilings, follow the east passage to the lockboat. Meet Merrin near the watch shelter at Wickglass. The foundry has two entrances: the night register unlocks the north gate, and the south sluice drains the service tunnel. Either route reaches the casting floor. Interrupt Name Theft to keep your MP, and use Breakwater when the Hollow Cantor prepares Shattering Peal. Paid rest is available at the watch shelter.

## Chapter VI · The Last Witness

After returning the stolen names in Wickglass, step onto the service lift east of the casting mould. At the Bell Meridian, read the keeper's inscription and sound the three resonators in sequence. Cross the inner bridge to face Kael's Echo. Look for an optional duty roster south of the inner hall. The last mirror records a permanent choice, and Elara in Greyhaven responds to the ending and any evidence you bring.

## Chapter VII · The Living Roll

Follow the mountain trail beside Lys’s camp after the Bell Meridian, then speak with Elara. Enter the Root Archive through the old door at the front of the Greyhaven council hall. Kael's decision at the mirror determines how he can enter the inner archive. Interrupt Redaction or use Breakwater to prevent it from disabling the party's skills. The southern shelves contain optional evidence.

## Chapter VIII · The Public Docket

The east door beyond the living roll leads through a continuous 3D passage to the Crown Ward. Recover a court copy of the transfer orders in the north records yard and ask Lys to testify in the south alley. Once both are in hand, enter the court and face the Gilt Magistrate. Interrupt Writ of Seizure and use Breakwater against Sentence. After the fight, publish the orders and names or seal the witnesses’ names. Both decisions are saved. The safehouse in the south alley offers paid rest.

Distinct creatures appear throughout the expedition, with the Cinder Hound on Old Pine Road, the Sluice Newt below Saltreach, the Marrow Moth at White Pilings and the Inkwell Scribe in Wickglass. Their attacks, timing and sprites differ. Already cleared encounters retain their clearance in existing saves.

## Chapter IX · The Price of a Name

Take the northeast door from the court to the Crown Mint. Publishing the docket earns a passage opened by the workers. Sealing the names opens Merrin’s service route. The routes meet at the feed gallery, with an optional wage ledger in the southern counting room. Brace for the Hollow Assayer’s Slag Hammer and break its renewed armour with Fracture. Releasing the crucible reveals where the Mint sent its shipments.

The Lockjaw Scarab and Scrip Revenant also appear in earlier chapters. Existing saves preserve the clearance of the sites they now inhabit.

## Chapter X · The Borrowed Years

The northeast door in the Mint’s smelting hall leads to the Royal Observatory. Read the keeper’s log, set the transit lens on the north terrace and explore the southern terrace for an optional contract. The Veiled Astronomer alternates Falling Zenith, Borrowed Time and Parallax. Use Breakwater to brace for Zenith, interrupt Borrowed Time and let Parallax resolve without an interruption. The wheel below the telescope releases the years taken from Greyhaven’s witnesses.

## Chapter XI · What the River Keeps

After releasing the borrowed years, take the northeast hatch in the observatory dome. Drain the lower gallery from the pump alcove and follow the conduit to the West Weir. The southern archive contains Kael’s original covenant. When the Flood Regent prepares Reclamation, interrupt the attack or use Breakwater to prevent it recovering HP. After the battle, return the families’ pages and decide whether Kael’s testimony should go to court.

## Chapter XII · The Last Assize

The northeast door in the West Weir’s register chamber leads to the court stair. Sending Kael’s testimony to court opens the north gallery. Returning the pages privately opens the south service passage. The optional auxiliary cord in the south belfry weakens the Bell Marshal’s toll and makes it interruptible. Defeat the Marshal and lift the emergency order at the east bench.

## Chapter XIII · The Lantern Run

After lifting the order, walk through the south door of the hearing chamber into Gullhook Harbour. Two boats are looking for a way home. Follow either breakwater to a beacon, then cross the outer span to reach the other. The first boat in helps against the Wreckwyrm. The west tug blunts Keelbreaker, while the east glassworkers prevent Black Tide from draining MP. Search the wreck northeast of the watch hut for a memory of Neris’s first crossing.

The Coral Mauler and Widow’s Veil roam the piers. Lighting both beacons opens the central boom. Defeat the Wreckwyrm and sail from the tip of the south pier. Talk to Elder Elara in Greyhaven, where the south gate now leads back to the harbour.

## Chapter XIV · The Twenty-Eighth Chair

Once Elara has counted the survivors, approach Greyhaven’s fountain from the south and open the hatch. The Singing Cistern connects four galleries by a rotating bridge. Turn it from the central pivot. If you retreat to the south stair while the bridge is out of reach, use the recall lever on the landing.

Read the pump log in the east gallery and answer the pipes in the west. The first boat you rescued in Gullhook determines the signal. You can play with the sound off. Rafter Fiends and Jade Helices guard the galleries. Block Crystal Spit to keep a Helix from growing a fresh shell. A detour southwest can soften the Stone Choir’s Full Organ attack. Beyond the choir, open the air lock and return to Elara.

Saves from the previous level cap apply banked XP up to level 24 on load. This preserves current HP and MP.

## Returning patrols

Old Pine Road has five initial encounters. Three still count towards Elara's commission. The glassworks has two new threats along its side aisles. Ordinary sites can repopulate after **20 seconds of active play outside the sector and out of sight**. Up to two returning patrols can be active in each campaign area independently. Story encounters stay cleared and returning patrols never undo quest progress. They grant reduced rewards of 10 shards and 12 XP.

## Controls

| Action | Keyboard |
| --- | --- |
| Forward / backward | W or Z / S, or Up / Down |
| Turn left / right | Left / Right |
| Step sideways | A or Q / D |
| Interact | E |
| Local discovered map | M |
| Pause / resume combat | Space |
| Active party skills | 1 / 2 / 3 |

The outdoor road is a narrow path with small clearings. Visible monsters engage within reach even from the side, so the road encounters cannot be bypassed. Engaged creatures visibly approach melee distance; impacts and framing follow the approach. There are no invisible random encounters. Walk through the eastern village gate to reach the road, enter the distant glassworks facade, and find the stairs in the north-east corner of its great hall. Ten visible, animated wall torches light the darker crypt. Open handrails leave the entry view clear. The entrance stairs provide a return route; the Warden chamber has another staircase. The Region button provides an overview. Retreat preserves HP/MP and resets undefeated opponents. Combat saves resume at the encounter checkpoint rather than mid-animation.

## Development

Node.js 24 and pnpm 10 are recommended.

```sh
pnpm install --frozen-lockfile
pnpm dev
pnpm test
pnpm build
```

The build checks TypeScript, produces `dist/`, builds the versioned offline cache and packages `release/The-Glass-Below.html`. The standalone HTML embeds the environment illustrations, creatures and both audio codecs. Installation as a PWA requires HTTPS. Browser storage is versioned and existing prototype saves remain compatible. Saves from chapters 1.0 and 2.0 migrate to valid positions in the revised village and narrow woodland trail, preserving progression, equipment and health.

- `src/campaign.ts`: chapter state, XP, equipment, quests, travel and outdoor patrol rules.
- `src/chapter-ui.ts` and `src/chapter.css`: dialogue, region map, journal and party UI.
- `src/engine.ts`: deterministic world/combat simulation, legacy crypt mode and patrols.
- `src/region-world.ts`: two-dimensional region maps, buildings, residents, physical passages and discovery.
- `src/region-geometry.ts`: village architecture, gateposts, trees, furnaces, pillars, staircases and distant landmarks.
- `src/renderer.ts`: textured 3D rendering, gate animation, depth fog and illustrated character billboards.
- `src/impact-art.ts` and `src/spell-art.ts`: procedural combat animations.
- `src/save.ts`, `src/audio.ts` and `src/updates.ts`: persistence, Web Audio and explicit updates.

### Music authoring

Editable MIDI scores and render reports are in `music/`. Run `python3 scripts/render-soundfont.py` with numpy, FluidSynth, ffmpeg and a local General MIDI bank. Set `GLASS_SOUNDFONT` to choose another bank; the default is the local MuseScore General HQ used in the neighbouring projects. `GLASS_TRACKS=title,village,road` renders only those scores. The SoundFont itself is not part of the repository. The renderer checks for overlapping notes, renders three passes, extracts a settled loop, bridges the seam and checks decoded OGG/AAC peaks. `public/audio/manifest.json` records sample rates, durations and levels. The original sound-effect synthesis remains in `scripts/compose-audio.py`. `python3 scripts/render-footsteps.py` renders only the six softer heel-to-toe footsteps, preserving every music master.

## Verification and deployment

Automated tests cover both the legacy expedition and the complete chapter quest chain, solo/recruited combat, XP and equipment effects, save migration, map constraints, patrol timing/visibility, audio codecs/scene transitions, update checks and creature/effect framing. Browser checks cover desktop, tablet and iPhone-sized portrait/landscape layouts. The reproducible local scene launcher at `tests/visual-qa.html` checks the village, kiln stairs and great crypt hall without playing through the entire chapter. Physical-device Safari audio, battery use and PWA installation still require on-device checks.

`.github/workflows/deploy.yml` tests, builds and deploys `dist/` on pushes to `main`. GitHub Pages uses GitHub Actions and relative asset paths. Environment illustrations are original generated artwork; the existing creature drawings are unchanged. Hollow Oath informed the illustrated combat style and Dinosaur Resurrection only the exploration perspective; no assets from either game are included.

Doors and conversations share a 1.35-metre interaction reach, measured from the rendered viewpoint. Advancing towards a resident adds a short approach to speaking distance; one distant grid step no longer opens a shop or a conversation.
