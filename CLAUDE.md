# CLAUDE.md: working notes for Claude (and humans) on this repository

This repository generates Ethereum Institutional's interactive, sourced maps behind a landing page: the **Web3**
map (a radial map: three generations of the web as rings, cut into theme wedges), the **Digital Asset Taxonomy** (a
Venn diagram of digital money, tokenized real-world assets and other crypto-assets, with single-select **regulatory
lenses**) and the **Digital Asset Networks** map (network types crossed by consensus admission, with named networks,
their institutional participants and **architecture lenses**), plus a **Decentralization** page (eleven gauges, levels 1 to 5, with lenses), a **Privacy** map (in progress), with Identity and **Quantum**
pages stubbed as work in progress (Quantum carries drafted sections: Shor and Grover, where they bite a ledger, the
Ethereum roadmap now and next), with a **Scenarios** index (one written scenario, the rest planned). Live site: https://ethereum-institutional.github.io/ei-digitalassets/ (landing),
`/web3/`, `/taxonomy/`, `/networks/` and the other pages.
Read `README.md` for the layout and each map folder's `README.md` for its editing guide; this file records conventions
and decisions behind them.

## Where the source lives and how it ships

- The source of truth is the `maps/` folder of the private repository ei-platform. The public repository
  `ei-digitalassets` is a mirror written only by ei-platform's `maps-mirror.yml`; never edit it directly (a change made
  there is overwritten by the next mirror run). The ei-platform root `CLAUDE.md` says how a session works with the owner.
- These maps are the source of truth for the rest of ei-platform (owner, 29 October 2026): its definitions and source
  register follow `data/`. After changing `data/`, run `python3 tools/align.py` from the ei-platform root; its CI fails
  until you do.
- Flow: a branch (in ei-platform, a worktree under `.worktrees/<topic>`), a pull request, CI (`maps.yml`), a merge to
  ei-platform `main`, then, when the owner asks to publish, `gh workflow run maps-mirror.yml --ref main`. The mirror's
  own `build.yml` and `pages.yml` then build and publish the live site from the mirror's `main`. A pending-changes
  batch and the glossary entries kept in step with it go without a second-model check: the owner reviews the built pages
  and the sources (owner, 6 November 2026; batch 1 was checked in Perplexity, batch 2 and later are not).
- Commands run from `maps/`: `cd maps && npm run build`, then `npm run check`.
- **The mirror carries Architecture and Scenarios at the high level only** (owner, 16 November 2026, D58: readers reach
  the full maps on ethereuminstitutional.org). `maps-mirror.yml` runs `scripts/public-trim.mjs` on the mirror's copy:
  Architecture becomes its eight areas with their one-line text (`kind: architecture-overview`), Scenarios keeps the
  index with a `public_link`, the scenario folders, `architecture.yaml`, `overview.yaml`, `layout.yaml` and `systems/`
  are removed, and the two folders' sections of this file and the READMEs are replaced; the script fails if any
  scenario step, component note, flow or due diligence question survives. The link and the public intros live in
  `data/public.yaml`. CI (`maps.yml`) trims, builds and checks a copy on every pull request. When you rename a section
  heading the script replaces (`## Architecture page`, the Scenarios bullet), update the script too. Full content here
  stays as it is; the history of the public repository was left untouched.
- **A change to a classification or a house rule opens an issue on ei-digitalassets first** (owner, 10 November 2026:
  the public record of why a map changed): what the map says today, the sources read with their dates, the proposed
  change and its reasoning, labeled `map change`. The changelog entry and the pull request cite it by number. The
  mirror commit's message is fixed, so GitHub cannot close it across repositories: after the mirror run, close it by
  hand with a comment linking the mirror commit and the live page. Wording fixes and new badges need no issue. The
  public repository's issue and pull request templates live in `.github/` here and are mirrored with the rest. Every
  commit that resolves a public issue ends its message with a line `Refs Ethereum-Institutional/ei-digitalassets#N`,
  the pull request body maps commits to issues, and the closing comment on each issue names the ei-platform commit and
  the mirror commit (owner, 10 November 2026: the why of a change should be traceable from either repository).

## Status and versioning

- The taxonomy is a **v0.x draft that has not been reviewed by legal counsel**; 1.0.0 follows that review.
- **No banner** (owner, 15 November 2026: the maps have been reviewed): no page carries the amber "Under development"
  notice any more, and the footer's "not legal advice" stands for it. A `notice:` in `site.yaml` still renders if one is
  ever needed; the due diligence pages keep only "Vendor names are examples, not endorsements." No page carries the
  "in progress" tag (`wip` in `data/nav.yaml`).
- SemVer as described in `CHANGELOG.md`. Record every change under `## [Unreleased]`, and add a dated entry to the
  ei-platform root `CHANGELOG.md`.
- No release is published for now (v0.1.0 and its tag were deleted and the mirror's history squashed, 27 October
  2026). A release is a tag `vX.Y.Z` pushed to the mirror after a mirror run; the mirror's `release.yml` builds the
  versioned HTML, attaches it, and marks `v0.x` releases as pre-releases with a warning at the top of the notes.
- License: CC BY-SA 4.0 for the content and MIT for the code (`LICENSE`, `LICENSE-CODE`; owner, 9 November 2026: share-alike lets
  institutions adapt the maps privately and friendly projects republish them, while anyone who distributes an adapted
  version must share it back under the same terms; until then CC BY-NC-ND 4.0, which barred the commercial reuse the
  Architecture page invites). Do not change it without explicit instruction.

## How the build works

- `data/taxonomy/*.yaml` (taxonomy), `data/networks/*.yaml` (networks), `data/home/site.yaml` (landing page) and the stub
  folders (`data/identity`, `kind: static`), `data/privacy/*.yaml` (a Venn map with `badges.yaml`) and `data/web3/*.yaml` and `data/adoption/*.yaml` (radial
  maps, `kind: radial`: `rings.yaml`, `themes.yaml`, `layout.yaml`, optional `lenses/`) are the only places content lives;
  `data/nav.yaml` is the shared navigation (`wip: true` adds the "in progress" tag). `src/template.html` holds the
  Venn map page's styling and rendering code only; `src/radial.html` renders radial pages and `src/static.html` the
  landing page and stubs, both with the same styles. Per-page settings (`lens_groups`, `badge`, `pill_scale`, `legend`, `panel_default`, `intro_more`, `facets`) live in each
  `site.yaml`, and drawn notes in `layout.yaml` `annotations:`; `layout.yaml` `canvas` sets each map's size. Never put page-specific content in a template. A new
  page is a folder with a `site.yaml`, an entry in `PAGES` in `scripts/build.mjs` and an entry in `data/nav.yaml`.
- **Readability (owner, 15 November 2026, after a review as an institutional reader):** the home page groups its cards
  under three questions (what digital assets are; where they run and what you can trust; what institutions do with
  them), Web3 first as the most basic, with no reading path, so each reader goes as they see fit; the menu follows the
  same groups (`group` in `data/nav.yaml`), separated by a rule. Every intro is about two sentences: what the page
  answers and how to use it; the argument goes behind the "Why…?" or "More" link (`intro_more`), as Networks does.
- **Plain words first (owner, 15 November 2026):** a Venn badge may carry `summary:`, a list of `{ k, v }` labeled lines
  (on Privacy: Hides, Still visible, You trust, Compliance, Issuer keeps, Runs on, Track record or Cost; on Identity: What
  it is, then what it answers, its limits and where it reaches the ledger), shown in the panel in place of the paragraph,
  with the full `desc` folded under "Full description"; every line restates the desc, never adds to it. Each Adoption
  lens carries `verdicts:`, one plain line per dial shown in bold above the measured reading (the level names cannot
  serve: a dial reads the weakest of its measures), and `glossary:` in `data/adoption/site.yaml` explains reading terms
  (HHI, finality, builder) on hover. A pill named by a bare standard number says what it does first: "Readable
  signatures (EIP-712)", "Contract signatures (ERC-1271)", "T-REX (ERC-3643)" (not "Permissioned tokens": several
  standards make a token permissioned), "Transfer checks (ERC-7943)". The Networks bands keep the paper's terms (owner).
- **Long blocks (owner, 15 November 2026):** a section or item text of about 90 words or more keeps its opening sentences
  (about 30 words) as `text` and the rest, word for word, as `detail`, shown behind a closed "More"; `fold_items: true` on
  a section puts its detail and items behind that one "More" (Adoption's independent assessments and Project Acacia).
  Write new long passages the same way.
- **Cross-links (owner, 16 November 2026, public issue ei-digitalassets#29: the maps read as silos):** `related:` in a
  page's `site.yaml` (`{ path, text }`) draws a "Read alongside" strip under its sections, and `see: [path]` on a section
  or item adds "See also" links; Identity, Privacy, Architecture and Scenarios link to each other this way. Paths are
  page paths, checked by the build. Link only to top-level pages a public reader can open: the mirror carries no scenario
  or due diligence pages.
- The shared navigation (`navHtml` in `scripts/build.mjs`, styled in `src/template.html`) folds behind a menu button
  named for the current page under 700px, with the list absolutely positioned under it; on wider screens the button is
  hidden and the links flow in a row (owner, 10 November 2026). Keep the toggle script inline in the nav markup, since
  every template takes the nav from the build.
- `npm run build` validates the data (unknown circle ids or badges, missing definitions, bad statuses, lens colors,
  lens-only circles, `licensed_under`, `bridges`, `networks` maps; rings, themes and cells on radial pages) and
  writes `dist/` for every page. `npm run check` renders each map in headless Chromium, applies every lens and
  writes `dist/preview.png`, `dist/networks/preview.png` and `dist/web3/preview.png`. Run both before committing; CI runs them on every push and pull request.
- `dist/` and `node_modules/` are git-ignored. Never hand-edit generated HTML.
- **Review highlighting:** wrap new or changed text in `[[hl]]…[[/hl]]` to show it in yellow with `EI_REVIEW=1 npm run
  build`; the plain build fails while any marker remains, so they cannot ship (owner, 13 November 2026).
- The favicon is Ethereum Institutional's own (`src/icons/`, taken from ethereuminstitutional.org on 28 October 2026):
  the build inlines it in every page's head, so it works on nested pages and in the release HTML. Replace the three
  files if the site's mark changes.
- CI runners are pinned to `ubuntu-24.04` because Playwright 1.56 cannot install Chromium on Ubuntu 26.04.
- Writing `.github/workflows/*` (ei-platform's or `maps/.github/`) requires a token with the `workflow` scope; commit
  those from a local clone.

## Diagram conventions

- **Color semantics (strict):** red only for negative (prohibited, banned, higher risk); amber/orange only for
  caution or hesitation; green only for positive. Otherwise use neutral hues (blues, violets, blue-teals, grays);
  avoid green-leaning teals. Use exactly red `#c81e1e`, amber `#d97706`, green `#15803d` for those meanings.
- **Lens colors:** grouped lenses use ink `#14130f` as the lens color (it also draws "depends" dashes) and pick
  group colors from: fuchsia `#a21caf` crypto/virtual assets, sky `#0ea5e9` stablecoins/payment/fiat-referenced
  tokens, deep cyan `#155e75` securities/investment tokens, indigo `#6366f1` commercial bank money, navy `#312e81`
  central bank money. `npm run build` rejects red/amber/green-looking hues other than the three tokens and any two
  colors in one lens closer than ΔE00 20.
- "Digital" means represented on distributed ledger technology (DLT). Outer set is **Digital Assets**, not
  "crypto-assets", because regulators use "crypto-asset"/"virtual asset" as legal terms that exclude CBDCs, deposits
  and securities. **Digital Money** is any sovereign currency (tokenized) or native cryptocurrency used as money,
  represented on DLT. Assets that only meet a broad definition of money (tokenized MMFs, community coins) stay in
  Tokenized RWAs / Other Crypto-Assets: they are an investment in, or claim on, something other than money itself.
- **Other Crypto-Assets** (not "Other Digital Assets"): value comes from use, access, community or protocol rights,
  not a claim on money or an off-chain asset, whether the token is native or mirrors another record. Matches MiCA's
  "crypto-assets other than ARTs/EMTs"; "Other" = crypto-assets not counted as Digital Money. Descriptive, not legal.
- **The panel (owner, 12 November 2026):** on the Taxonomy the definition panel changes only on a click, not on hover
  (`panel_click: true` in `site.yaml`), because a passing pointer kept replacing the definition being read; a click outside
  the circles or Esc clears it. Other pages keep hover until asked. On every Venn page the panel's sources (a circle's, a
  badge's and a lens's) sit behind a closed "Sources (n)" summary, so they are there for whoever wants them.
- Digital Money = Native Cryptocurrencies + Tokenized Currencies. Tokenized Currencies are grouped **by issuer**:
  Central Bank (CBDC, split retail/wholesale), Commercial Bank, Regulated Non-Bank (incl. FMI Tokens), Other Issuers.
  The four issuers are drawn as rounded boxes (`t: rect`), not circles (owner, 26 November 2026: they group by who
  issues, not a category of asset); solid, because long dashes on this map mean "depends, exempt or restricted" under
  a lens. Their corners must stay inside Tokenized Currencies in both layouts; Unlicensed is clipped to the Other
  Issuers box, and lens perimeters follow the boxes' rounded corners.
- **Stablecoins** cut across Commercial Bank, Regulated Non-Bank and Other Issuers; the word must never appear
  only inside Other Issuers. The licensed circles sit in bank ∩ non-bank; the hatched "Unlicensed" zone and the
  Algorithmic circle sit only with Other Issuers.
- **Unlicensed, not "higher risk"** (owner, 29 October 2026, after a colleague's review): the label states the fact
  (no regime reviewed licenses these designs as stablecoins); how much risk a coin carries is for each institution
  and jurisdiction to judge. The red hatching stays because prudential treatment is sourced (Basel Group 2b).
  **Algorithmic** means only reflexive mint-and-burn designs (TerraUSD); crypto-collateralized stablecoins (DAI,
  USDS) are unlicensed stablecoins, not algorithmic. **Synthetic Dollars** (Ethena's USDe: crypto plus short futures,
  a basis trade) are a separate circle in Other Issuers, outside Stablecoins, joined by a look-alike line, in the
  issuer's own words; their lens status follows Algorithmic unless a note says otherwise.
- **Licensed or Recognized Stablecoins** and **Licensed or Recognized Payment Tokens** are `lens_only` circles sharing
  one position: hidden on the default map, shown only under a lens that mentions them (a lens may mention only one).
  "Payment token" is used inconsistently (CBUAE and the Swiss draft: fiat-backed tokens; FINMA 2018, Singapore
  DPT and the UK FCA's 2019 guidance: broad crypto incl. BTC), so use the Payment Tokens circle only where the regime's legal term is a payment token
  limited to fiat-backed tokens; otherwise the Stablecoins one.
  - **Licensed** = that regime gave the issuer a license (never inherited from another regime). **Recognized** = its
    regulator made a token-specific decision (accepted list, verification, registration, no-objection). Tolerance
    during a transition and classification (e.g. "not a security") count as neither.
  - **Only show these circles where the regime is enacted** (even if not yet in force, e.g. UK, GENIUS); proposals
    and drafts (Switzerland, Korea, Singapore as of October 2026) go in the Stablecoins note instead.
- Token badges are pinned to their circle and never move; USDC and USDT sit side by side in Regulated Non-Bank, USDC
  nearer the licensed circle because more regimes recognize it. `licensed_under` in `tokens.yaml` makes the
  licensed circle a lens shows stretch to take the badge in; lens groups can list `tokens`; `bridges` in `layout.yaml`
  route a group's outline through empty space so it stays continuous without enclosing other circles.
  Re-check `licensed_under` whenever licenses change. The licensed circle stretches towards the side its badges sit
  on, so a badge left of it (HSBC RedCoin, HKMA) does not drag it over unlicensed badges. HSBC RedCoin (RCHKD) is a
  bank-issued stablecoin on HSBC's own DLT network, placed in Commercial Bank ∩ Stablecoins, and drawn only under the
  HKMA lens (`only_under` in `tokens.yaml`: a badge relevant to one regime stays off the general map). Regional licensed stablecoins follow the same rule (owner, 10 November 2026): JPYSC under JP, EURCV, EURXT and
  EURR under MiCA, PYUSD and SoFiUSD under GENIUS, each placed by its legal issuer (EURR is Bridge's, so it sits with
  the non-banks). Badges of different lenses may share a slot. BUIDL (Funds) and JPMD (Deposit Token) are drawn only
  under US lenses, BUIDL under the SEC lens and JPMD under GENIUS, which excludes deposits: USDT and USDC are the only
  tokens on the general map apart from the native coins, because of their size (owner, 10 November 2026).
- **Two layouts, one map (owner, 9 November 2026):** `layout.yaml` is the wide 1600×1300 map for desktops; `layout-column.yaml`
  is a 700×3190 column for screens under 900px, read top to bottom as Digital Money (Tokenized Currencies, then Native
  Cryptocurrencies), Tokenized Real-World Assets (Financial Instruments, then Commodities, then the rest) and Other
  Crypto-Assets. The column is the wide block turned on its side: the four issuer circles stacked, the Stablecoins band
  down beside them, the licensed pill in the bank and non-bank gap, so every overlap keeps its meaning (the build
  compares nothing, so re-check overlaps by eye when circles move). Badges carry a `column:` place and may name
  `also_in` circles; the build checks a badge's center against its circle and `also_in` in both layouts and runs every
  label check on both. The page picks the geometry once by viewport before drawing and reloads on crossing the
  breakpoint; a lens-only circle stretches along whichever axis its badges overshoot. Every Venn map and the Scenarios
  map shrink to the phone's width under 900px (no sideways scroll); `npm run check` renders every page at 1440px and
  at 390px and applies every lens at both. Privacy and Identity keep their three-circle shape on a phone (owner, 9
  November 2026: a three-circle Venn cannot stack; they already fit). Choosing a lens names it in a
  strip at the top of the map and scrolls the map's top into view; `#lens=<id>` opens the page with a lens applied.
- **Studio theme (owner, 25 November 2026; released 26 November 2026):** `theme: studio` in a Venn page's `site.yaml` applies the website
  designer's toolkit to our own layout, so the map keeps its geometry, labels, badges and phone column (no zooming to
  read Digital Money) while taking the designer's look: circles in one brand teal (`#058a9f`, `brand/tokens.json` chart-series-4,
  the designer's `#00879d`) with 4.5% fills that deepen as they nest;
  plain sans labels throughout the map (no white chips behind them; owner, 26 November 2026: they looked heavy); no frame around the map; soft shadowed cards and pill buttons below it; and an
  edge-to-edge map under 900px. Circles with their own `colors` (Unlicensed, Algorithmic, Synthetic Dollars) and every
  lens color are left alone. Enabled on the Taxonomy only, for review; removing the line restores the current look.
  The theme also carries the designer's zoom shell: a toolbar (zoom in, zoom out, fit, full screen) that stays in view
  while the map is on screen, a breadcrumb of the circle zoomed to, pinch, Ctrl or Cmd + scroll, drag to pan once zoomed
  in, double-click (or "Zoom to" in the panel) to fit a circle; a plain scroll still scrolls the page, so the lenses and
  text stay below the map, and fit returns to the whole layout, which reads without zooming.
  A "Regime" dropdown above the map (grouped like the lens box, kept in step with it) and a guided tour (owner, 26
  November 2026): `tour:` in `site.yaml` lists steps (`circle`, optional `lens`, `title`, `text`); "Take the tour"
  plays them in a card with Back and Next, zooming to each circle on a wide screen and scrolling to it on a phone, and
  a step may switch a lens on (the Taxonomy's eighth step shows the BIS money tests). Tour text restates the circles'
  definitions and the lens notes; it never adds a claim they do not carry. The build checks every step's circle and lens.
  `open: true` opens an expandable circle for the step (closed again on the next step), and `badge: <id>` rings one
  badge. The Networks tour starts with Permissionless consensus, then Bitcoin's probabilistic finality, Ethereum
  mainnet in Dynamically Available, Ethereum mainnet opened to its institutional participants and its pinned
  attributes, then the rest of the map (owner, 26 November 2026: lead with permissionless and Ethereum mainnet).
  The Taxonomy tour's digital money steps cover commercial bank money (the Commercial Bank circle, tokenized deposits,
  deposit tokens) and stablecoins (across issuers, bank-issued against deposit tokens, regulated non-banks) and skip
  CBDC (owner, 26 November 2026: commercial bank money and stablecoins are the main conversation). A tour step never
  zooms closer than 40% of the map's width, and `badge:` may not ring a badge that is drawn only under another lens
  (the build checks it).
  Zooming fits a circle into about half of the part of the map on screen, clear of the tour card, so its neighbors
  stay in view (owner, 26 November 2026: the first fit was too close). When a step first switches a lens on, the tour
  scrolls the Regime menu into view and pulses it, to teach the control; `pin: true` clicks the circle as a reader would,
  then scrolls to the definition box below the map and pulses its border, so the reader learns where definitions live
  (owner, 26 November 2026: show it where others will find it, not a copy in the card). A circle too large to zoom into
  (a whole family) is scrolled to the middle of the screen instead. Under the studio theme the Regime menu is the one
  way to choose a lens: the box below the map keeps only its legend, and the "Lens:" strip over the map is hidden.
  The page itself is the layout to show (owner, 26 November 2026: "exactly what I'd like to see on our webpage"): the
  maps' own navigation on top, then one full-width bar with the title, the intro, the Regime menu and the tour button,
  and the map straight under it; the page opens scrolled past the navigation so Digital Assets and Digital Money are in
  view, and on a phone the bar compacts to one row of controls. The map uses the full width of the page.
- **Text clears the border:** the build rejects a subtitle or sub-line wider than its circle at that height (a width
  estimate of 0.52 of the font size per character, 4 units in), so shorten it or split it over `lines2`.
- RWA: Commodities, Credit & Trade Finance (private credit, loans, receivables; renamed 29 October 2026 so "credit"
  is where readers look for it), Real Estate, Collectibles & Luxury, IP & Royalties, Financial
  Instruments (Equities, Funds, Fixed Income, Derivatives, with hybrid overlaps for structured notes and
  trackers/warrants). Funds do not overlap Derivatives. Loans packaged into bonds (e.g. MBS) move to Fixed Income.
  Settlement/collateral tokens are treated as part of the asset they carry; there is no separate settlement-token circle.
  Perps are not on the Derivatives sub-label (they are almost always exchange positions, not tokens) but stay in its
  definition, because legally they are derivatives in every lens that addresses them.
- **Other Crypto-Assets** (29 October 2026): drawn as a ring, Utility & Infrastructure in the center and the other seven
  equally spaced around it (owner: no 3 by 3 grid); Community Coins sits top right so the Swiss lens corridor clears
  the title. Digital Art (subtitle NFTs), Gaming, Community Coins, Governance Tokens, Utility &
  Infrastructure (DePIN, AI compute; DeFi is a sector, its tokens land here or in Governance), Loyalty & Access
  (loyalty points, tickets and passes, merged because regulators carve out closed-loop tokens), Staking & Wrapped,
  Identity & Domains. Staking & Wrapped stays here (a claim on a native coin, not money or a real-world asset); a
  "claim on" connector to Native Cryptocurrencies shows while it is hovered or picked (`on:` in `layout.yaml`).
- **Native cryptocurrencies stay in Digital Money** (EI house view, reaffirmed 29 October 2026): they are the money of
  their own ledgers. Only the ten largest are badged; L2 tokens are governance tokens (L2s use ETH for gas), and the
  L2 networks themselves are on the Networks map.
- **Tokenized money market funds** stay in Funds (sourced to the Taurus design paper, September 2026, and the ECB
  Macroprudential Bulletin, April 2026): even a constant-price fund is a share with a dealing cut-off; income arrives
  as more units (BUIDL, BENJI) or a rising price (Spiko, uMINT, USYC). Ondo USDY is a note from a bankruptcy-remote
  vehicle, not a fund: if ever named it goes in Fixed Income. The RWA definition states the three **register models**
  (ledger as statutory register: Spiko; part of the official record: BENJI; secondary record with clawback:
  WisdomTree) because "represented on DLT" spans all three.
- Keep the map lean: prefer explaining in definitions and lens notes over adding circles.
- **Share-linked tokens (owner, 21 November 2026, public issue ei-digitalassets#41, after IOSCO's 2026 tokenization
  report):** Equities holds tokens that are the share or an entitlement to it, held directly or through an intermediary
  (a security entitlement, as in DTC's tokenization service); a token that only tracks a share's price (an
  over-the-counter derivative contract or a tracker certificate, such as Robinhood Europe's stock tokens or xStocks)
  sits in the Trackers overlap. Product names stay on the Networks entries, not in the Taxonomy definitions.
- **Footers** carry only the house-view note and the license, with the version on its own line below; selection rules,
  method, the frameworks a map follows and the dates readings were checked stay in these notes, the sources and the
  public issue (owner, 14 November 2026: an inclusion rule in the Networks footer read as unprofessional, and the method
  and attribution are not needed in public). The text is the same everywhere: "This map is an Ethereum Institutional house
  view for discussion, not legal advice." then the license; scenario pages say "This scenario", and the home and
  Scenarios overviews use the plural (owner, 14 November 2026: footers consistent across the maps).
- **Breadcrumb:** on a sub-page whose parent path is also a page (Quantum and Scenarios), the eyebrow's last part links
  back to the parent, built by `eyebrowHtml` in `scripts/build.mjs` (owner, 14 November 2026: an easy way back to the
  Quantum overview).
- **Writing style:** American (US) spelling everywhere (tokenized, recognized, decentralized, color, license, center);
  quoted source titles keep the spelling of the document they name. No em-dashes anywhere (content, notes, docs, UI text, commit messages); use commas, colons,
  semicolons, parentheses or separate sentences. En-dashes are fine in number ranges (e.g. Arts. 3–5). Quote YAML
  values that contain ": ".

## Digital Asset Networks map (`data/networks/`)

- **Permissionless first (owner, 9 November 2026):** Permissionless consensus sits on the left of the wide map and on top
  of the phone column (`layout-column.yaml`, under 900px), Permissioned on the right or below, Public spanning both;
  public permissionless is the north star and comes first. Badges carry `column:` places; `zoom` strips live in the
  layout files (none in the column, which stacks). Expanded circles overlap their neighbors in both layouts, as before.
- **One screen on desktops (owner, 26 November 2026):** the wide layout is a landscape 2000×940 canvas, with every
  participant circle (Swift, Besu, Jurisdictional, Agorá, Partior and the network pills) collapsed by default, so the
  whole map fits under the bar without scrolling; `fit: true` in `site.yaml` caps the map at the screen's height and
  `map_title: false` drops the in-map title the bar repeats. Keep new circles collapsed and inside that canvas.
  `text_scale: 1.4` (wide layout only) grows every map text by 40%, with collapsed pills, expandable circles and their
  participants growing around their own centers, so the screen-sized map stays readable (owner, 26 November 2026: the
  text was too small); size new label stacks and badge rows for the scaled text. No region collapses (owner, 26
  November 2026: the whole map fits, and folding a side did not help); only the participant circles open and close.
- **The three permissionless settings are dashed rounded boxes** (owner, 26 November 2026: they are settings of the
  consensus protocol, not kinds of network like the solid Public, Consortium and Private circles): Quasi Permissionless,
  Dynamically Available and Fully Permissionless are `t: rect` boxes with `dash: true`, nested and inside Public, on
  both layouts. Their corners must stay inside the Public ellipse; the build checks that their labels clear the box.
- Two classifications on one map. Network circles: **Private** (one operator), **Consortium** (a pre-selected group,
  admitted by agreement; Buterin's 2015 split, sourced to MAS and BIS 2023) with **Jurisdictional** inside it (all
  participants in one jurisdiction or currency area; owner, 2026-11-23, public issue ei-digitalassets#42: "Sovereign"
  suggested the state runs the ledger, and Jurisdictional is the BIS's own term), **Public** (anyone may
  transact and run a node, whatever the consensus rule). Consensus overlay: two rounded rectangles side by side,
  **Permissioned** (over Private, Consortium and Public's crescent) and **Permissionless** (over the rest of
  Public), the latter holding three nested bands from Lewis-Pye and Roughgarden, "Permissionless Consensus" (arXiv 2304.14701): **fully
  permissionless** (center: the protocol knows nothing about who runs it; proof of work), **dynamically available**
  (known staked identifiers, some honest staker online; longest-chain PoS, Ethereum mainnet's fork choice),
  **quasi-permissionless** (the model assumes every honest staker online and the paper names no fraction; in practice
  each protocol fixes the quorum of stake that must keep voting, more than two-thirds in classic BFT designs and 60% under
  Solana's Alpenglow, so never write "two-thirds" as the band's rule (owner, 6 November 2026); BFT-style PoS and elected sets). Band labels on the map read "Quasi Permissionless / Dynamically Available / Fully Permissionless", the paper's own terms. The three
  challenges (unknown players, player inactivity, sybils) are explained in the Permissionless definition, never
  drawn as circles.
- **House rule:** a network is permissioned whenever joining consensus requires review by existing participants.
  So the XRP Ledger (curated default UNL) and Stellar (quorum sets) are public but permissioned; TRON, BNB Chain,
  Hyperliquid and Avalanche are quasi-permissionless (anyone may stand or stake) with concentration caveats in their
  notes. Admission by selection is permissioned too (owner, 13 November 2026), so Polygon PoS sits in public
  permissioned consensus: a validator applies, is scored, reviewed and interviewed, and waits for a seat; its
  description says it returns to quasi-permissionless if admission is again set by an objective on-chain rule, as the
  open stake auction was at launch (the test Canton fails).
  **An Ethereum Layer 2 reads as permissionless consensus only at Stage 2 of ETHBEAT's Stages framework** (ETHBEAT was
  L2BEAT; owner, 10 November 2026, public issue ei-digitalassets#11): at Stage 2 the operator holds no power beyond a
  bounded delay (forced inclusion, permissionless fraud proofs, a 30-day exit window for any upgrade not tied to an
  on-chain provable bug), so the rollup's consensus is Ethereum mainnet's and the badge moves into Dynamically
  Available beside it, the sequencer noted as a delay-bounded service; below Stage 2 it stays Permissioned however its
  sequencer is run, because the operator or its Security Council still decides something the protocol does not. Stage
  2 does not itself require open sequencing, which is why the rule says so. Base, Arbitrum One and OP Mainnet are
  Stage 1 (10 November 2026); re-read ETHBEAT before moving any of them.
- **Ethereum mainnet** is the chain; never write "on Ethereum" for a deployment. "Ethereum" alone is used only in
  compound terms (Ethereum ecosystem, Ethereum client, Ethereum Virtual Machine). Do not add asides such as "(press
  report)" in descriptions; the evidence level belongs in the source title. Its badge sits in dynamically available,
  with the note that Casper FFG adds quasi-permissionless finality. Slashing for double signing is accountability,
  not sybil resistance (stake is the sybil cost).
- **Canton** is drawn as a small ellipse ("Network of Networks") inside Consortium, its tip in Consortium ∩ Public,
  inside Permissioned: the Global Synchronizer and Canton Coin are the public part; SV-voted admission, sponsor plus
  committee approval for validators, stakeholder-only storage and no global state make it firmly a consortium.
  Where Public reaches into Consortium, it marks consortiums with public read elements that remain consortiums
  (owner, 26 November 2026: readability does not change permissioned consensus, and no outsider can run a validator
  that checks the ledger and refuses an invalid change); Hedera sits there too, public but council-run.
  Daml and Canton are Apache 2.0, so what is closed is its data and membership, not its code.
  Corda shares the ellipse on the consortium side (same model). Cosmos and Polkadot do not belong there: each member
  chain is a complete shared ledger. Hedera is the contrast: council-run consensus but one shared verifiable state.
- **Badges** are networks, named (not tickers, because "ETH" is overloaded). `eth: true` = Ethereum blue pill
  `#627eea` (runs an Ethereum client, the EVM, or settles on Ethereum mainnet); otherwise gray `#6b6760`. The ETH
  mark disc is Ethereum gray `#3c3c3d`. These two brand colors are used only on this map (`ETH_BLUE`, `ETH_GRAY` in
  `src/template.html`; the legend's `mark` item takes `pill:` for its pill color). A network is shown if institutions
  can use it as infrastructure (a regulated or licensed issuer's stablecoin or tokenized asset on it, or regulated
  institutions settling on it) or it is the clearest live example of a region (Bitcoin, Cardano); Dogecoin, Monero and
  Zcash left the map under it (owner, 13 November 2026, public issue ei-digitalassets#27: market capitalization measures
  an asset, which the Taxonomy map covers). The rule is recorded here and in the issue, never on the page: the footer
  carries only attribution and the license (owner, 14 November 2026). Rollups that settle on Ethereum mainnet, and Ethereum mainnet itself, carry
  `mark: ETH` (a small disc). **Expandable circles** (`expand: collapsed | expanded` in circles.yaml, `collapsed:`
  geometry in layout.yaml) hold participants as `small` badges of `kind: participant`, each with its own source; a
  click opens the circle on top of the map, a lens closes any open one. `pill: true` network circles look like a badge
  while collapsed (ink or gray by `eth`) so the map reads the same as before: Ethereum mainnet, Base, Arbitrum One,
  OP Mainnet, Polygon PoS, Solana, Stellar, Avalanche, XRP Ledger, Hedera, BNB Chain and Canton list the regulated
  institutions with live deployments on them (G-SIBs, large asset managers, FMIs and payment firms; pilots are named
  as such). **Ethereum mainnet's participants (owner, 10 November 2026):** institutions that issue or settle on the chain
  (tokens, funds, bonds, stablecoin settlement, on-chain data) and asset managers that stake ETF holdings; brokerage access
  to ETH stays on ethereuminstitutional.org/deployments. At most 25: the twenty largest issuers by size (public market
  cap, checked against companiesmarketcap.com and stockanalysis.com; private firms by reported valuation) plus five
  notables (Tether, Circle, Franklin Templeton, Amundi, the State of Wyoming), so the circle stays readable; a
  smaller issuer leaves the mainnet circle but keeps its badges on other chains (public issue ei-digitalassets#23). Besu private chains (Private), Swift shared ledger, Partior and Project Agorá (Consortium) list their
  participating institutions the same way. Other Private badges are Quorum (archived) and Hyperledger Fabric; name
  only Besu among Ethereum clients. Add a network or participant only with primary-source documentation (say in the
  text when a claim rests on press or an industry report), and agree additions or removals with EI first; do not
  record the reasons for leaving a network off the map here.
- **Besu house view** (in the Private definition): Apache 2.0 license, built-in permissioned consensus and
  allowlisting, neutral foundation governance, mainnet compatibility, and Java last. Do not list other execution
  clients. Besu is now an LF Decentralized Trust project (`besu-eth/besu`); it no longer supports Clique or Ethash.
- Lenses here are architecture, not regulation: `scope: networks` lenses highlight badges via a `networks:` map
  (`in` | `part`) and leave the circles alone. Each intro defines the layer, why it exists and what it buys.
- **Settlement finality lens** (owner, 10 November 2026, after OpenZeppelin's Technical Risk Assessment on Blockchain
  Networks, April 2026): `in` where the protocol declares finality and an attacker who reverts it forfeits slashable
  collateral (Ethereum mainnet; its rollups once the batch is posted and that mainnet block is final, the challenge window
  governing only withdrawals to mainnet: owner, 13 November 2026, after the OP Stack and Arbitrum documentation), `part` where
  finality is declared on the trust of an admitted or elected set with no collateral or only part of it at risk (BNB
  Chain's self-bonded 200 BNB, Solana without automatic slashing, the XRP Ledger, Stellar, Hedera, Canton, Corda, the
  permissioned ledgers), unmarked where it is probabilistic (proof of work, Cardano, and TRON by the assessment's
  reading, though TRON's own docs call 19 confirmations irreversible: the note says both). Each note gives time to
  finality, what an attacker loses, production clients and the longest halt, from the network's own documentation with
  the assessment as the second source. Finality lives here, not on the Adoption page (owner: a settlement property,
  not a cause of adoption) and not on the Architecture page (owner: that page is Ethereum-specific, not a general ledger
  questionnaire). The six badges the assessment covers carry its halt, client and penalty facts in their descriptions.
  Finality is now the Settlement finality row of each network's At a glance chart (`chart_only: true`), not a menu
  lens (owner, 13 November 2026: the Architecture menu filters only Layer 1, Layer 2 rollup and sidechain).
  Every chart also shows "Confirmed in" and "Final in" as fact rows (owner, 13 November 2026): proof-of-work and
  longest-chain networks show the common convention marked never absolutely final; permissioned networks show
  "Immediate" with timing set by the operator.
- **At a glance chart** (owner, 13 November 2026, public issue ei-digitalassets#28): clicking a network shows fact rows
  (`glance_facts` in `site.yaml`, values under each network's `glance:` in `circles.yaml` or `networks.yaml`; an
  `ethbeat` link must also be one of the network's sources) and one three-step scale per `chart_only` lens
  (`rights-read`, `rights-transact`, `rights-deploy`, `rights-validate`, `rights-govern`, `fees`, `finality`; `chart:`
  sets `order`, `label`, `tip`, `values` and, where the order differs from out, part, in, `scale`). Every scale runs
  from most restricted (left) to most open (right): open is not the same as preferred, so unidentified fee recipients
  and probabilistic finality sit on the right. `na` marks a right that does not exist (no box filled, "Not
  applicable"); a note starting "Not yet" reads as unconfirmed. A `?` shows the row's one-line `tip`; a `+` opens the
  network's note. Descriptions do not repeat what the chart says. The five rights follow
  `definitions/networks/open-admission.md`: public (anyone), open (objective criteria, no discretion), selected.
- Network facts were last checked 25 October 2026; validator counts and sequencer status drift quickly.

## Web3 page (`data/web3/`)

- A radial map (`kind: radial`): an ink hub, then one ring per generation from the center outwards (Web 1.0 read;
  Web 2.0 read / write; Web3 read / write / own), each keeping the previous capability and adding one. The rings
  are cut into wedges: a label wedge at the top holds the ring names, and each other wedge is one **theme** from
  `themes.yaml`, clockwise: Use case (Webpage; Social media; Digital assets), Implementation (Yahoo! Directory;
  Twitter; Circle USDC), Technology (Apache, LAMP; jQuery; Ethereum VM), Language (HTML; JavaScript;
  Solidity), Identity (a bold name with smaller examples: Local, LDAP; Federated, SSO and SAML; Decentralized, Verifiable
  Credentials and Allowlist) and
  Content creation (Platform curated; User curated; Ownership retained). Every cell is one illustrative, sourced
  example, not a list. No ETH disc or ink badge on this page: that marking belongs to the networks map. The hub names
  the themes: clicking one highlights its wedge across the rings; clicking a ring's name enlarges that ring and the
  hub (the other rings shrink to thin slices showing each cell's name along the arc); Esc or a click outside
  restores it. There is no lens dropdown on this page. Yahoo! Directory, not Wikipedia, is the Web 1.0 implementation: Wikipedia is
  written by its users and is O'Reilly's own example of the Web 1.0 to Web 2.0 shift (Britannica Online to Wikipedia).
  The Implementation row names products, not networks (Yahoo!, Twitter, USDC), so Ethereum mainnet is not a cell:
  USDC was chosen over the larger USDT because it is mostly on Ethereum mainnet and recognized by more regimes.
- **Naming (house rule):** write "Web3", never "Web 3.0", except when explaining the naming. "Web 3.0" has meant two
  things (Berners-Lee's Semantic Web, and Gavin Wood's April 2014 "ĐApps: What Web 3.0 Looks Like"); most explainers
  distinguish them, and "Web3" now means only the decentralized web, which is what ethereum.org, Wikipedia's article
  title and Chris Dixon's Read Write Own use. Do not claim the two terms are identical; say the short form reflects a
  community-formed definition.
- The house narrative: in every generation open-source technology plus a common standard built the new paradigm
  (Apache and HTML over TCP/IP; Ajax and jQuery with SAML 2.0 and OAuth; the EVM and Solidity with ERC-20 and
  ERC-721), and identity moved from one provider's directory (LDAP) to federated providers to self-custodied keys.

## Adoption page (`data/adoption/`; was Decentralization)

- **Cause and effect on one page (owner, 9 November 2026, on external feedback that the title confused):** the name stays
  Adoption. The intro states the house thesis in third person: institutions adopt the ledgers that decentralization made
  trustworthy, whether or not they value decentralization itself, so the dials measure the cause; each scored lens ends
  its intro with an "Adoption today" sentence carrying a dated, sourced adoption fact (the Networks map's named
  deployments and market values; DefiLlama's stablecoin supply, marked as the provider's figure). Generic lenses
  (consortium, single operator) carry none. A per-lens evidence strip waits for the Concord rendering (D57).

- **The Ethereum Foundation's primer for governments** (ethereum.org, July 2026) is cited only for the Foundation's own
  positions and ethereum.org facts; its comparisons relay OpenZeppelin's figures, so the maps cite OpenZeppelin for those
  and keep their own, newer numbers where they differ (owner, 10 November 2026). **Developers** are read from Electric
  Capital's live dashboard (monthly active developers by ecosystem) rather than its retired annual reports, with the
  Foundation's about 11,000 EVM developers quoted beside Ethereum's as the conservative figure the owner trusts.
- **Independent assessments beside the dials** (owner, 10 November 2026): no new dials for OpenZeppelin's six
  dimensions, since five are dials here under other names and the sixth is the "Adoption today" line; a "Read
  alongside independent assessments" section maps its dimensions to the dials, and the Ethereum mainnet, Solana and
  Canton notes carry its March 2026 figures as a dated second source, with disagreements shown (Solana's genesis share:
  Messari 48% against the report's unverified "more than 90%"). Technology selection stays on this page; the
  Architecture page is not a general ledger questionnaire.
- **Renamed Adoption** (owner, 29 October 2026; URL `/adoption/`, the old `/decentralization/` redirects): adoption
  follows decentralization, so the page leads with that claim and measures the decentralization behind it on the same
  eleven dials. Its first section names a dated outcome from a closed-membership ledger of the same era (TradeLens,
  built on Hyperledger Fabric, closed in 2022 for want of industry-wide collaboration), as facts with sources and our
  view stated as ours; this narrows the earlier rule below that the prose never argues against a named ledger.


- A gauges page (`kind: gauges`, rendered by `src/gauges.html` from the same files as a radial page: `rings.yaml` =
  the five levels, `themes.yaml` = the ten properties with a cell per level, `lenses/`): eleven dials, one per property
  (operating history, developer base, who can stop it, security you can price, who can change the rules, property
  rights at the base layer, verifiable by anyone, open entry and exit, no single point of technical failure, neutral
  issuance, neutral inclusion), each on a scale of 1 (one party holds the property) to 5 (an open network holds it), the property named
  beneath. Each cell says what that level means; thresholds cite their standard (the 2023 US Merger Guidelines' HHI
  lines for share-based properties, ethereum.org's one-third and two-thirds client lines, Budish for cost of attack,
  securities-law disclosure thresholds for the founding share). The purpose is to show what a global shared ledger
  gives an institution that no single-party ledger can, and where Ethereum mainnet lands beside four other public
  ledgers measured the same way (Bitcoin, Canton, Solana, Stellar; owner decision, 26 October 2026). The prose of the
  page never argues against a named ledger: each named lens states its readings, its dates and its sources, and says
  inside each note what that ledger does well on the property.
- **Gauge colours** are the one semantic scale on the site: 1 red `#991b1b`, 2 orange `#ea580c`, 3 yellow `#d9a406`,
  4 yellow-green `#65a30d`, 5 green `#166534` (`scale:` in `site.yaml` may override). The numeral on every segment and
  in the dial's centre carries the value, because the yellow and yellow-green steps are close for red-green
  colour-blind readers; never use these hues elsewhere.
- **Lenses** (`lenses/*.yaml`, `cells` maps each property to a level, `notes` carries the reading, date and source):
  *Ethereum mainnet* first and default (`default_lens`), with measured readings and a short hard-number `readings`
  line under each dial, then the named public ledgers in alphabetical order (`order` 2 to 5: *Bitcoin*, *Canton*,
  *Solana*, *Stellar*), each with its own readings, notes and dated sources, then two generic architectures, *A
  typical consortium ledger* (levels 1 to 3) and *A private chain, one operator* (level 1 everywhere). A lens sets
  every needle; the panel shows the property, its five levels and the lens note for the current level. Keep the
  architectures generic; other product names belong on the networks map. Canton is read as the Global Synchronizer
  and Canton Coin run by its Super Validator nodes (one vote per ordering node, 13 nodes on 26 October 2026); Solana
  is read under Alpenglow (live since 21 October 2026: 80% of stake finalizes in one round, 60% in two, more than
  40% offline halts it); Stellar's consensus weight is Tier 1 membership (ten equal organizations, threshold 7);
  Bitcoin's is pool hashrate share.
- **Re-read every lens when a cell changes.** Whenever a dial's cell definitions in `themes.yaml` change, every
  lens file is re-read against the new cells in the same change, not only Ethereum mainnet: the named ledgers and the
  two generic designs alike, with the level, the reading and the note updated and each lens's weighted score
  recomputed. A lens left on old cells reads against definitions it no longer meets.
- **Measurement choices (house):** share-based properties are scored on the HHI (counts the whole distribution; a
  long tail of small operators counts) with the Nakamoto coefficient shown beside it, because it is tail-insensitive
  (Ovezik et al. 2025); but the HHI is count-insensitive, so on the stop dial its bands apply only to an open
  consensus set, a set that admits its own members reads at most level 3, and three or four parties able to halt
  settlement reads level 2 whatever the HHI (owner, 26 October 2026; Canton and Stellar read 2, the generic
  consortium 3). A party is whoever can switch the validators off or sign for them, so a staking pool counts by its
  node operators, not its brand; on the rules dial a closed body that votes reads level 3 only once it has amended,
  delayed or rejected something the implementer proposed, otherwise the vote is a ratification and the ledger reads
  level 2, vendor decides (owner, 26 October 2026; Canton and Stellar read 2); the developer dial is absolute, not a race: level 5 is thousands of active
  developers with no single employer or funder paying most core maintainers, level 3 is hundreds to about a thousand
  or one organization writing most of the core; the count is Electric Capital's broad measure with applications
  included, and the number of implementations is scored only on the resilience dial, never twice (owner, 26 October
  2026); open entry reads 5 when taking part in consensus needs no approval and no mandatory requirement beyond a
  modest fixed one, so proof of work at any scale through a pool qualifies; property rights read 5 with no freeze
  function and no balance changed outside the rules in the last ten years, older interventions disclosed for ever
  (Bitcoin 2010 and 2013, the 2016 DAO fork); the cost-of-control reading is the value of stake to the safety threshold
  and whether it is slashable; the resilience dial (no single point of technical failure) takes the weakest of three
  readings, as the registered scorecard does (eiplatform D52): the number of client implementations in production
  (one is level 1, five or more is level 5), the largest client's share of nodes on the lines a quarter, a third, a
  half and two thirds (above two thirds is level 1), and node spread on the HHI by provider, country and legal
  jurisdiction with the EU as one (the stop dial's lines); where a ledger publishes no node-spread figures the note
  says so and the level rests on the readings that can be measured; client share is read from the community's own
  series (clientdiversity.org, the ethereum.org snapshot) with the basis stated; years of operation count from genesis (30 July 2015) and the 2016
  DAO fork is always disclosed, with the 2018 refusal of EIP-999 beside it. The same rules apply to every named lens: stake that is neither slashed nor specific
  to the chain caps the cost dial at level 3, while chain-specific proof-of-work hardware over USD 10 billion reads
  level 4 (the attacker loses it by the market, Budish) and only protocol slashing over USD 10 billion reads 5; a
  validator-voted freeze list is "freeze by process" (level 2); a ledger with no global state reads "participants see
  their own records" on the verify dial; on issuance we count holdings an identifiable party can sell or vote, so
  unattributed coins dormant for more than ten years (Patoshi) are disclosed, not counted, and a founding share of a
  quarter or more reads level 2. These readings are a public, simplified cousin of the registered scorecard in the
  eiplatform repository; keep the two consistent and do not publish the registered method's text here.
- **"What an open ledger attracts"** (`stats:` in `site.yaml`): four figures for Ethereum mainnet (holders of
  tokenized dollars, tokenized real-world asset value, tokenized currency in circulation, active developers), each
  dated and sourced; say when a figure includes Layer 2s. **Weighted score** (`score:` in `site.yaml`, `weight` per
  theme; the default weights sum to 105 since the inclusion dial was added, and the score divides by the sum): one number from the ten dials, with sliders so a reader can set their own
  weights (kept in their browser only, keyed to the default weights so a change of defaults resets them; a "Your
  weights" tag shows while custom weights apply). The legitimate concerns about Ethereum mainnet (builder concentration and ePBS; clients above a
  third; node concentration by provider and jurisdiction; unattributed stake and the undisclosed 2014 pool) live
  inside the notes of the dials they belong to (inclusion, resilience, stop, issuance), each with the work addressing
  it; there is no separate concerns section. Keep them current, and write the page in direct address ("you",
  "your risk committee"), not about "an institution".

## Privacy page (`data/privacy/`)

- A Venn map (no `kind`) of what each design hides **from the public** by default, with **confidential tokens at
  the center** (owner, 26 October 2026: the conversation institutions and individuals are having, with differing
  requirements): three circles after Project Epic's dimensions, **Confidential tokens** (how much: amounts and
  balances, asset type counts here; left, read first, heavier line `sw`), **Anonymity** (who: counterparties) and
  **Private execution** (what: contract logic and state, smaller and below), inside "Privacy on a shared ledger", plus a **Before the block** box under the
  Venn for designs that hide only timing and intent until inclusion (private RPC, order flow auctions, encrypted
  mempools): it is not the page's focus. Orion alone hides only the logic (a vault's allocation encrypted, the token
  and its holders public; owner, 7 December 2026, public issue ei-digitalassets#44), so the logic-only region holds one
  badge and carries no note. The
  narrative sits under the map in `sections` (the map template's `__SECTIONS__` slot, sources collapsed). The
  canvas is smaller than the other maps and `pill_scale: 1.3` enlarges the pills, so the designs read larger than
  the circles; keep labels and pills clear of every circle line. The intro's claim is that privacy on Ethereum is
  thriving today, in many forms.
- **House view (owner, 26 October 2026):** institutions and regulators broadly agree that permissionless privacy
  (anyone may enter, no check) is a reputational risk that lets unlawful actors evade reasonable controls. What they
  want is permissioned privacy among verified participants and assets, ideally with a notary for lawful, auditable
  decryption, on any EVM ledger (private, consortium or public, any consensus), for fungible and non-fungible tokens
  (ERC-20 stablecoins and deposit tokens through ERC-3643 and ERC-7943), on open audited standards, correct by
  on-chain verification, post-quantum, with operators you choose or run yourself (no fixed operator set, no
  dependence on another network, no fee beyond gas) and flexible wallets, with no association with a permissionless
  privacy service (owner: using a service that also serves permissionless privacy can itself raise concern); fees may
  be none or a commercial license. This is the first section under the map
  and the `wishlist` preset in `facet_presets`; no design meets all of it, and the page says so without calling any
  design flawed.
- **Scope (owner, 26 October 2026; to review later):** designs that run the EVM or settle on Ethereum mainnet (so
  Aztec, an Ethereum Layer 2 with its own virtual machine, is in, read as "Its own non-EVM rollup or chain" under Where it runs; there is no separate EVM facet).
  Settling on Ethereum mainnet means Ethereum mainnet verifies the design's state, or verifies a proof that bounds the
  design's bridge to it (owner, 25 November 2026: widened so that Miden, a non-EVM chain live with real assets and
  bridged to Ethereum mainnet through Agglayer, whose proof caps what the bridge can lose, is in; the rule of
  27 October 2026 had left it out). Such a design is read like Aztec and Tongo under Where it runs, and its notes say
  that Ethereum mainnet checks the bridge, not the chain's transactions. Live designs are solid pills;
  designs on a public testnet only (`status: testnet`: Bermuda, Nightfall) are hollow pills. Non-EVM ledgers
  (Canton) and designs archived or never deployed (Anonymous Zether; ERC-7945, a Final standard with no deployment)
  are held, fully written, in `data/privacy/held.yaml` (not read by the build) so the decision can be revisited.
  The PSE benchmark's protocols were reviewed on 27 October 2026: Tongo (Starknet, read like Aztec) and Merces (live
  with caps on World Chain and Monad) were added; Scroll Cloak (dormant) and Payy (rollup drained and halted 24 September
  2026) are held; Miden was excluded then, is in scope since 25 November 2026 and on the map since 7 December 2026 (above; PENDING-CHANGES M109); the rest
  are non-EVM, prototypes, or not a privacy design on a ledger, to be re-checked against the widened rule (M108).
- **Badges** (`badges.yaml`) are designs, named, placed by what they hide from the public, `eth: true` blue. Each
  `desc` says what is hidden, from whom else, what you trust, what survives for the issuer, where it runs and its
  track record, in that order, and says what the design does well. Removed products are not drawn (Besu private
  transactions with Tessera, removed in Besu 25.6.0, are named in Pente's note as its predecessor).
- **Focus on** (the sidebar; `facets` and `facet_groups` in `site.yaml`, each badge's `status`, `since` and
  `facts`): factual facets of a confidential token in seven groups, permissioning and disclosure first (the scale
  fully permissionless, e.g. Tornado Cash / selective disclosure or screening, e.g. Railgun / permissioned by allow
  list or verified credentials, e.g. Paladin, examples in the help text only, never in the labels; a design
  capable of several has each; association with a permissionless privacy service, because the reputational risk travels
  with a shared pool or network or a named service, not with software each institution deploys for itself (owner: so
  Paladin Zeto's open variants do not taint Noto, Pente or a permissioned Zeto deployment); sanctions and compliance checks, built in or capable; and who else can see
  it, where a notary with an on-chain notice is the owner's auditable route), then technology, running it, tokens, trust and safety, track
  record, performance. Access control is a permissioning model, not a privacy technology (owner, 26 October 2026):
  designs whose data is simply kept from the public read `offchain` (data off chain, commitments or roots on chain). A reader picks values; within a facet any value matches, across facets all must, and
  `part` makes a dashed partial match; `match: all` (Tokens supported, Hidden from, Issuer controls) requires every picked value; "partly" is never its own value but a `part` of the value it partly meets (post-quantum and on-chain verification read `part: ['yes']`). Post-quantum has a third value, only salted hashes
  or roots on chain (owner, 26 October 2026: institutions want post-quantum cryptography or this): nothing on the
  public record to decrypt later, though signatures and the channels carrying the private data stay classical;
  Paladin Noto and Pente, ZKsync Prividium and Rayls read it, and the wish list accepts either. A facet with nothing
  picked never filters. A preset (the institutional wish list) applies a set of picks and stays active while the
  reader edits them: it filters only by its `require` must-haves (the wish list requires permissioned privacy, compliance checks and post-quantum, read as
  post-quantum cryptography or only salted hashes or roots on chain, so a fully permissionless design never ranks, nor one
  that leaves data on the public record a quantum computer could open later; owner, 8 December 2026, public issue ei-digitalassets#45: that is not durable
  privacy), keeps every design that meets them highlighted (solid with every choice,
  dashed otherwise) and ranks them in the panel by choices met, a partial counting half; removing a choice re-ranks
  but never hides a design. Every value has a chip, muted when no design has it, so a preset never picks something
  the reader cannot see. Institutional use reads in production, a public pilot (named institutions, published results) or
  none found; unnamed claims do not count, and the wish list accepts production or a public pilot (owner, 26 October 2026). Without a preset, if nothing holds every pick the closest designs are dashed and ranked, with a tick or cross per choice in its
  fact sheet; facets readers value differently (permissioning, association, compliance checks, who else can see it,
  issuer controls, disclosure) carry `neutral: true` and get plain ink boxes instead, never green or red (owner: a
  cypherpunk reads a notary as a defect, a compliance officer will not consider a protocol without one). Status and years live are filled by the build from `status` and `since`
  against `facts_as_of`. The facets follow the PSE private transfers benchmark (private-transfers.pse.dev; `pse:`
  names its property) so a reading can cite it, verified against the project's own sources. The benchmark repository
  is now `github.com/ethereum/private-transfers-benchmarks`. What it measures and we do not (gas to shield and
  unshield, waits to enter or leave) is not repeated here: a badge's `pse:` (one or more evaluation ids) fills the
  "Entering and leaving" row (`from: pse`) with a link to its evaluation (owner, 27 October 2026). Facts only, no house
  requirements and no ranking: the institutional wish list is a reader's preset, not a score. Every figure (value
  held, gas, anonymity set) carries its date and source in the fact's `note` and `sources`.
- **Legal history is dates and holdings only** (designation, court holding, delisting), never intent or character;
  people are not named. Say which version a fact applies to (Privacy Pools v1 and v2).
- **The whole page is public** (owner, 26 October 2026); there is no registered or gated version for now. The earlier
  plan for a registered confidential-tokens matrix is on hold.
- **Filters and information:** 18 facets are filters in the sidebar (permissioning and compliance: permissioned or
  permissionless privacy, association, compliance checks, who else can see it, issuer controls; technology: privacy
  technology, correctness checked on chain, post-quantum; running it: where it runs, who operates it, dependence on
  another network, fees, who can change the code; tokens; track record: live since, institutional use, audited,
  license). Facets marked `filter: false` are information only, in each design's fact sheet (hidden from, how a view
  is given, where proofs are made, status, keys, wallet, finding your balance, exit, censorship, failure, value held,
  steward, incidents, gas, latency, anonymity set): they barely separate the designs or are mostly unknown.
  **Who else can see it** merges the notary and the operator's view: only the parties; a notary, with an on-chain
  notice; a notary; the operator sees everything (owner: the notary is captured once, not twice).
- **Before the block** designs (Flashbots Protect, MEV Blocker, Shutter) have no `facts`: they are context on the
  map, not confidential tokens, so the sidebar counts 32 designs. A badge's `status_note` explains its status in the
  fact sheet (Paladin: generally available software each institution deploys; no named production deployment).
- Names: Bermuda Bay (not Bermuda); 0xbow Privacy Pools (not Privacy Pools alone); Merces (TACEO's, named in its
  description; the short label keeps the pill clear of the circle lines).

## Identity map (`data/identity/`)

- The first draft (6 November 2026) was reviewed by the owner on the built page and went without a second-model check
  (owner, 6 November 2026); a later check applies to material changes as `AGENTS.md` §2 says.
- A Venn map (no `kind`) of the mechanisms that answer the three questions an institution settles before an asset moves
  (owner's brief, 6 November 2026): **Verified identity** (who: KYC, KYB and KYA; left, heavier line), **Proof of
  control** (which key: signatures, smart accounts, device keys) and **Permission** (what the address may do; smaller,
  below). A mechanism is placed by the question it answers on its own; the overlaps hold the ones that answer two, and
  the center the ones that answer all three. Ethereum blue marks a mechanism on an Ethereum chain or an Ethereum
  standard; gray marks one that works off the ledger and feeds it. The sidebar calls a badge a mechanism
  (`facets_noun` in `site.yaml`; the Privacy page keeps "design").
- **Wording (owner, 6 November 2026): blocklist and allowlist.** Issuers' own words are "blacklist" in the contract
  (Circle's blacklister role) and "block" or "freeze" in their terms on the stablecoin side, and "registry",
  "authorized" or "permissioned" on the fund and deposit-token side (Securitize's DS Protocol, Franklin's BENJI holder
  list, JPM Coin); nobody says "denylist". The map says blocklist and allowlist, and "blacklist" only when quoting a
  contract. The blocklist badge is generic ("Issuer blocklist"); USDC and USDT are examples in its description, never
  the badge's name.
- **Digital identity is not decentralized identity (owner, 6 November 2026).** Government and sector schemes (Singpass,
  UAE PASS, iAM Smart, the EUDI Wallet, and many others) run on their operators' own systems, not on an EVM chain or any
  shared ledger, so they sit in their own box under the ledger box (`schemes`), and reach the ledger only through a
  mechanism in the circles (allowlist, attestation, credential proof). Decentralized identity (DIDs, verifiable
  credentials, vLEI) stays inside the ledger box. The exception is drawn:
  Bhutan NDI sits in the schemes box in Ethereum blue, because it anchors its identifiers to Ethereum and issues
  credentials on it while the register stays sovereign (owner, 10 November 2026: a scheme can embrace a public ledger). Scheme badges are named
  "HK · iAM Smart", the two-letter code first, and sit in that alphabetical order, the ICAO standard last (owner, 10
  November 2026).
- **A categorized list, not tiles (owner, 16 November 2026, ei-digitalassets#29):** `section_groups` in `site.yaml`
  (`{ id, title, icon }`, the icon from the pictogram library) and a `group` on each section draw the narrative under
  four headings (how identity reaches the ledger; where identity comes from; privacy and liquidity; compliance and
  choosing providers), every section closed until opened. Any page can use it; the Privacy map still uses tiles.
- **On-chain identity supplements KYC, KYB and KYA, never replaces them** (owner, 16 November 2026): the checks and their
  records stay with each institution; the ledger carries their result and a public record that controls were enforced
  (the event, not the reason). Permissioned pools on public protocols are the direction for liquidity, with the costs
  shown (Aave Arc, fragmentation). Identity data stays off chain: only a salted commitment or a proof reaches the ledger,
  which the EDPB's guidelines (v2.0, paragraphs 52 to 54) allow for and which stays hidden against quantum attacks.
- **House positions, flagged as Ethereum Institutional's:** the three-question framing; the schemes box; DNS can
  supplement a digital identity strategy but rarely suffices alone (its risks, and it does not reach the ledger where
  cross-border digital assets need identity checked; owner, 16 November 2026); most national schemes stop at the relying
  party, Bhutan's is the counterexample, and whether a scheme reaches a public ledger is a policy choice institutions
  can make the case for (owner, 16 November 2026); the signed-message checklist. The revenue proposal (reusable credentials, a credit score as a credential,
  underwriting) is held in `data/identity/held.yaml`, off the public page, for a scenario or a brief (owner, 6 November 2026).
- **Post-quantum is a facet of identity (owner, 7 November 2026):** `pq` in Focus on, group Keys and signatures, read
  for every mechanism. Nothing on the map is post-quantum today, so the values say where the classical link is
  (`classical`), that the mechanism is a ledger record exposed through its admin keys (`state`) or that the scheme does
  not say (`unstated`); `part: [pq]` is for a verifier a contract can replace (ERC-1271). The issuer preset picks it as
  a choice, never a `require`; the Quantum pages carry the timelines and the Identity page only says what breaks.
- **Agent mandates (owner, 9 November 2026):** no separate ERC-8226 badge; Know Your Agent is the one badge, and names
  ERC-8226 (Draft) as one standard to consider for the mandate layer, with the facets reading it as "partly". ERC-8320 (Draft) is named in the
  narrative as an attestation registry for assets, not a badge (the map is about parties). ERC-7943, written for
  real-world assets, is listed on the cash-leg scenarios as an option for a deposit token or a regulated stablecoin.
- **Folded tiles and a quiet sidebar (owner, 10 November 2026):** the narrative items under the Identity and Privacy maps fold
  behind their titles (`sections_collapsed: true` in `site.yaml`; `itemHtmlC` in `build.mjs`), and Focus on shows the
  presets with every filter group behind one closed "All filters" summary, because the long tiles and open filters
  distracted from the map. Since 15 November 2026 (owner) facets marked `key: true` show as "Key filters" above that
  summary, which then reads "More filters": on Privacy, six with few values each (permissioned or permissionless, compliance
  checks, who else can see it, issuer controls, institutional use, audited), so the sidebar stays short. The intro names no standard by number and carries no "reading as of" sentence; the facts
  date lives in the fact sheet (`facts_as_of`).
- **Identity is a live map** since 6 November 2026: no `wip` tag in `data/nav.yaml`; the site-wide v0.x notice still applies.
- **Vendors:** two or three examples of a kind or none (`AGENTS.md` §4); vendor claims are marked vendor-stated.
- **Labels:** the two big labels run on two lines, centered in each circle's own lune, because a one-line label at this
  size is wider than the lune; since 6 November 2026 the build checks every main label line against its circle's
  border, on every Venn map, as it already did sub-labels.

## Architecture page (`data/architecture/`)

- **Public mirror (owner, 16 November 2026):** this repository carries only the high level of the Architecture page, the
  areas from the clients to the ledger with their one-line text, each linking to ethereuminstitutional.org
  (`kind: architecture-overview`, written by ei-platform's `scripts/public-trim.mjs` from `data/public.yaml`). The
  components, key flows and due diligence questions are maintained by Ethereum Institutional and are not mirrored.

## Interoperability page (`data/interoperability/`)

- **A new page (owner, 24 November 2026, D59):** how an asset, a payment or a message on one ledger becomes usable on
  another, named Interoperability (the ISO 22739 term, 3.52) with "connectivity" naming the patterns inside it; after
  Scenarios and Architecture in the menu.
- **A grid, not a Venn (owner, 25 November 2026):** the first draft's three circles mixed two independent questions and
  could not show a route whose model each deployment chooses, so the page is a grid page (`kind: grid`). Columns, left
  to right, are who a route relies on to learn what happened on the other ledger (the issuer or an operator; an outside
  committee; each ledger checks for itself, by a proof, a light client or a secret), under an arrow "Fewer parties to
  trust"; rows are whether both legs settle together. The intro opens with the oracle problem between ledgers.
- **How a grid page works** (`grid.yaml`, `badges.yaml`; `loadGrid` in `scripts/build.mjs`): `grid.yaml` holds
  `outer`, `columns` and `rows` (label lines, `sub`, `desc`, `sources`), `columns_path`, `rows_path` and `arrow`. Each
  badge names its `col` and `row`, never x or y; the build places routes alphabetically in each cell and hands the
  result to the Venn renderer as rectangles, so the panel, Focus on, legend and sections work as on a Venn page.
  `span: [{ col, text }]` marks a route whose verifiers each deployment chooses: a dashed bar across those columns on a
  wide screen, a dashed pill per column on a phone (`short` names the route there). `family: true` draws a diamond: the
  route works only within one family of chains. On a phone the grid is transposed: rows become two strips side by
  side and columns stacked bands. Legend kinds `span` and `family`; `hollow_label` says what a hollow pill means.
- **Placement by what commits, not by what is claimed (owner, 25 November 2026):** a route sits where the check that
  releases the transaction is made. CLIP sits with the operator-run routes: a verification ledger that an operator runs
  commits it, with proofs only narrowing that trust (vendor-stated). The EEZ sits with the committee today (each
  rollup's owner chooses verifiers and threshold; the only verifier in the code checks signatures) with a bar to "by
  design: proofs" (core-protocol docs and roadmap, 23 November 2026). Agglayer sits with the self-checking routes and
  delivered as a message: Polygon calls it atomic, but its bridge settles on Ethereum mainnet before a claim, so the
  map shows both. LayerZero and Hyperlane are bars (each application picks its verifiers; Hyperlane from a trusted
  relayer to a rollup's own bridge, its light-client and ZK modules still in development); Axelar is committee only
  (its own proof-of-stake chain; no proof-based option documented).
- **Synchronous composability (owner, 25 November 2026):** named on the page and defined in
  `definitions/networks/synchronous-composability.md`. Two designs sit in both legs settle together, both hollow: the EEZ
  and Puffer UniFi (a based rollup; an operator today, gateways on a fixed rotation and TEE proofs, with a bar to "by
  design: L1 order, proofs"; its Signal Service not yet deployed to the testnet).
- **Inclusion, not only atomicity (owner, 25 November 2026):** each EEZ execution is atomic, but a cross-chain operation
  lands together only if a block builder's bundle or the composer's posting transaction includes it, so the EEZ reads
  "partly" for both legs together; Puffer UniFi's design instead relies on validators opting in to based sequencing
  (not yet implemented; how gateways' commitments reach builder-built blocks is undocumented). Reliance on builders is a
  censorship-resistance concern, since Ethereum mainnet's builder market is concentrated.
- Canton's Global Synchronizer is left off (owner, 25 November 2026: as a house view, Ethereum Institutional is not
  reviewing Canton for EVM compatibility at this time).
- Supporters of Ethereum Institutional (Chainlink, Circle, Consensys, Optimism) appear like any other route, named from
  public sources, with no relationship shown beside the name (owner, 25 November 2026: public sources, content reviewed).
- Every route is described from its own documentation, read on 24 and 25 November 2026; CLIP's claims are
  vendor-stated (no specification, customer or operator published). Two or three examples of a kind, never one product
  alone.

## Quantum page (`data/quantum/`)

- **November 2026 update (owner, 6 November 2026), from a Devcon India Q&A with Ethereum Foundation researchers:** the
  community's own threat estimate (2029 earliest, 2032 expected; ethereum.org says the end of the decade at the earliest)
  sits beside the regulators' deadlines; the protocol bottleneck is coordination, with 2028 the earliest on the current
  cadence; the account scheme is a lean adaptation of SPHINCS+ and the L1 prefers hashes over lattices; seed phrases
  survive the migration and the emergency plan (proof of seed) does not cover MPC custody, which needs agility and
  bunker mode now; coins nobody can move are recorded as an open question, no figures; and the AI cryptanalysis warning
  is on the algorithms page as a research view, hedged, not a forecast. Out of scope by the owner's decision: Layer 2
  migration (the pages focus on Ethereum mainnet) and the Beam chain history, proving costs and the wood-and-steel
  analogy. Named researchers appear only in source titles; the Devcon video is cited with the date its transcript was
  read. Competitors' exposed holdings and lost-coin shares named in the talk are not repeated.
- **December 2026 update (owner, 7 December 2026, after reviewing the Insights article on Glamsterdam and the AI
  warnings):** the roadmap shows the Foundation's goal moving from December 2029 (Protocol, 7 September 2026) to before
  the end of 2027 (2 December 2026, a goal, not a schedule), Hegotá cut to what accounts need for post-quantum
  signatures (scope due 17 December 2026), and the plan-and-threat figure redrawn on those dates (the strawmap's I* and
  J* are no longer drawn); the algorithms page carries the US joint statement and the NCSC statement of December 2026
  as dated facts and the classical elliptic-curve claim from the 3 December All Core Devs call as unconfirmed; the
  ledger page adds contracts that trust a signature (ecrecover, EIP-8151); the institution page adds Executive Order
  14412. Researchers' personal advice relayed only on X (timeframes in weeks, a balance threshold) is not carried:
  it could not be read from its source. Expect the roadmap and the figure to change again after 17 December and the
  Foundation's January review.
- An overview (`site.yaml`, short intro and four cards) with four static sub-pages under `data/quantum/<topic>/`
  (`algorithms`, `ledger`, `roadmap`, `institution`; nested `out` paths, the nav highlights the parent). Keep every
  sub-page to a few short paragraphs that link out (`more`) rather than explain in full. Their `sections:` hold: the two algorithms (Shor breaks elliptic-curve signatures and
  pairings; Grover only halves hash security, so hashes are weakened, not broken), where it bites a ledger (exposed
  account keys after a first spend; validator BLS keys; KZG commitments and pairing-based SNARKs; what is not at risk
  on a public ledger), and the Ethereum roadmap (now: hashes, STARK rollups, account abstraction via ERC-4337 and
  EIP-7702 lets an account run a post-quantum scheme today; next: Hegotá cut to post-quantum accounts with frame
  transactions (EIP-8141), EIP-7864 binary tree, Lean Ethereum with leanXMSS and leanVM aggregation; the Foundation's
  goal is a post-quantum Ethereum before the end of 2027).
  Source of record is ethereum.org's quantum-resistance page (dated on the page); say dates are community targets.
  A fourth section, "Where your digital asset team fits", frames the institution-wide programme (the team already
  knows novel cryptography and key management; inventory first; prioritize by exposure clock; post-quantum
  requirements in procurement and vendor management; crypto-agility; the NCSC 2028 / 2031 / 2035 timeline, the EU
  roadmap and NIST IR 8547). Sections link out to the primary article (`more`) rather than explain in full; sources
  stay collapsed.
  Landing-page tiles carry an `icon` from the pictogram library and a one-line tagline; the link text is "Open".
- **Article layout and figures (owner, 20 November 2026: the Quantum pages read as jumbled):** the four sub-pages set
  `layout: article`, which draws a numbered strip of the series (from the overview's cards, numbered with `numbered:
  true`), a readable column with an "On this page" list beside it on desktop, each item's More, link and Sources on one
  line, and previous and next links at the foot. An item may carry `figure: { svg, alt, caption }` naming an SVG in
  `data/quantum/figures/`; the build checks the file and the alt text. The three figures (what a quantum computer can
  and cannot reverse; the plan beside the threat; the fix, every layer rebuilt on hashes) come from Ethereum
  Institutional's own deck, redrawn in this file's color rules. Say "STARK proofs", not "STARK rollups", are post-quantum:
  a rollup also depends on its bridge and upgrade keys. IOSCO's quantum report (FR/07/26, November 2026) is cited for
  the ledger's harvest-now-decrypt-later exception, the finance timelines' gap on public blockchains, its threat range
  and its preparedness survey; key-exposure guidance is stated as general guidance, not attributed (owner, 20 November
  2026). Its Figure 3 dates for the UK are wrong; keep the NCSC's own.

## EI house views (flag any change to these in the pull request)

- Deposit Token is a subset of Tokenized Deposits (strict interpretation for tokenized deposits; deposit token =
  wallet-held, omnibus-backed, may circulate on public chains, e.g. JPMD on Base and Ethereum mainnet). A dotted
  "look-alike" line links it to bank-issued stablecoins: similar behavior, legally distinct.
- FMI Tokens (e.g. Fnality) are regulated non-bank money backed 1:1 by central bank reserves.
- Native cryptocurrencies count as digital money.

## Lenses

- One lens at a time; the taxonomy has two dropdowns (global standard setters; jurisdictions), the networks map one
  (architecture); `lens_groups` in `site.yaml` defines them. Jurisdiction `menu` labels start with the two-letter
  country code (UK, not GB) so the list sorts alphabetically, then name the regulator in brackets and the regime's term:
  "HK · Hong Kong (SFC): …", with the body repeated in `name` and `short` (owner, 10 November 2026: a reader should see
  whose reading it is; where a jurisdiction has several bodies, one lens per body, as Hong Kong, Australia and the UAE
  are split). A lens built on a statute that several bodies apply (MiCA, the GENIUS Act) keeps the law in the title and
  names the bodies in its first sentences. Every lens cites the body's or the legislature's own text; a law-firm note is
  a pointer, never the source.
- Each lens file has `status` per circle (`in` | `part` | `out`), optional `groups` (one dotted perimeter per group),
  `notes`, `sources` and `last_reviewed`. Add a source URL and date for every regulatory claim you change.
  Notes are keyed by circle id or by token ticker (e.g. `USDC:`), which overrides the circle's note for that badge.
- UAE: the federal securities regulator is the Capital Markets Authority (CMA), which replaced the SCA on
  1 January 2026. Dubai's VA law has no express securities carve-out; security tokens fall to the CMA.
- Lenses currently cover FATF, FSB, Basel (standard under review), BIS/CPMI, IMF (2019 classification), IOSCO, ISO
  (22739:2024, the technical vocabulary: groups for cryptocurrency, security token and utility token; NFT in notes; its
  definitions paraphrased and cited by clause, never quoted, because ISO's text is copyrighted; owner, 24 November 2026),
  and
  AE (ADGM, CBUAE, DIFC, VARA), CH, CN, EU (MiCA), HK (SFC and HKMA separately), IN, JP, KR, SG, SV (CNAD and
  the Bitcoin Law), UK, US (GENIUS Act), US SEC (`us-sec`, securities: "in" means a security; built on the Commission's
  17 March 2026 interpretation with the CFTC, Release 33-11412, which sorts tokens into digital commodities,
  collectibles, tools, stablecoins and digital securities, the 28 January 2026 staff statement on tokenized securities,
  and the 17 September 2026 Innovation Exemption for tokenized NMS stock, Release 34-106402).
- Regulatory facts were last checked October 2026 and will drift; re-verify before changing them.

## Planned / open

- Possible "token properties" control (yield-bearing, synthetic, fungible / NFT / wrapped / soulbound).
- **Scenarios** (`data/scenarios/`): this repository carries only the index (owner, 16 November 2026): the Venn of
  scenarios by what moves on the ledger, the bands, the role filter and one line per scenario, each opening on
  ethereuminstitutional.org (`public_link` in `site.yaml`). The scenario pages are maintained by Ethereum Institutional
  and are not mirrored.
