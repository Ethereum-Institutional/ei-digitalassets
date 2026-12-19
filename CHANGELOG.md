# Changelog

All notable changes to the Digital Asset Taxonomy. Versions follow [SemVer](https://semver.org): **major** for structural changes to the map
(new or removed circles, relabeled categories), **minor** for new lenses or token placements, **patch** for wording and source updates.
While the version is below 1.0.0 the taxonomy is a draft: it has not yet had legal or counsel review, and placements, labels
and lens treatments may change in any release.

## [Unreleased]

- **Editing guide (docs):** the manual mirror command in `README.md` now includes the node_modules and dist excludes and
  the public-trim step, as the mirror workflow runs it.

- **Identity and Scenarios (patch):** corrections from ei-digitalassets#46, checked against the spec text. ERC-7943
  standardizes canSend, canReceive and canTransfer without prescribing the identity model; freezes are always on the ledger
  (the Frozen event is mandatory) while eligibility changes have no standard event; a Status row names its implementations.
  An ERC-8226 mandate is keyed by agent, principal and target, with one limit per asset and direction, checked at the token,
  the principal's account or a standalone executor, and adds to the token's allowance. Re-checking eligibility on every
  transfer does not narrow the gap before a freeze; private submission does. ERC-7943 is named beside ERC-3643 for the asset
  token in the DvP and fund dealing scenarios, from onboarding to settlement. In eight scenarios CMTAT is named as a framework that
  implements ERC-7943 and ERC-3643's token functions without the identity registry, not as an alternative, and ERC-1400
  is no longer said to be in production. Privacy: the Zama badge names CMTAT Confidential, a security token built on its
  design.
- **Scenarios (minor):** a new scenario, Structured notes: an autocallable structured note on an index, its terms on the ledger,
  each observation signed by the calculation agent (EIP-712) and accepted only when the terms contract computes the same
  outcome, holders of record with transfers stopped on a date that could redeem, coupons and the redemption paid in
  tokenized currency, placement and redemption as atomic bands; ERC-7943 for the note with ERC-3643 as the alternative;
  BOCI (2023) and DBS (2025) on Ethereum mainnet from the Networks map. A new pictogram (`note`) and a tile at the top of
  the Cash and Asset lens; the four tiles below it re-spaced to fit.
- **Privacy (patch):** Paladin Zeto's post-quantum reading corrected from "No" to "Only salted hashes or roots on chain"
  and "No", by variant: its plain, KYC and Qurrency variants keep only hashes on chain, while its encrypting variants post
  elliptic-curve ciphertexts. Zeto meets the institutional wish list's must-haves again (ranked, dashed).
- **Privacy (patch):** the institutional wish list now requires post-quantum protection (post-quantum cryptography or
  only salted hashes or roots on chain) beside permissioned privacy and compliance checks: a design with nothing
  post-quantum, such as Orion, is no longer highlighted or ranked under it (public issue ei-digitalassets#45).
- **Identity (patch):** T-REX (ERC-3643) brought up to T-REX v5 and ONCHAINID v3, released 26 November 2026 and audited by
  OpenZeppelin: agent powers split into separate roles on OpenZeppelin's AccessManager, a role holder still acting alone
  unless the issuer sets an execution delay; ONCHAINID as an ERC-7579 smart account with ECDSA, RSA and passkey signers,
  identity types including AI agents, and claims with validity windows. EAS attestations can now serve as ERC-3643 claims
  (EAS), and ONCHAINID v3 registers AI agents as an identity type (Know Your Agent).
- **Taxonomy (patch):** the Hong Kong HKMA lens brought up to 7 December 2026. Licensed stablecoins: HKDAP is in a
  beta rollout on Ethereum mainnet, and HSBC RedCoin is in HSBC's banking app as well as PayMe, on a permissioned
  network HSBC runs with Ethereum technology. Fixed income: the CMU Digital Asset Platform launched on 25 November
  2026, and the tokenized Exchange Fund Bill trial trades on it settled in RTGS funds and e-HKD. Retail e-HKD: the
  HKMA states its preparation is complete, with no decision to issue.
- **Privacy (minor):** Orion is added as the first design that hides only the logic: it encrypts a vault's target
  allocation and per-asset holdings and leaves the token, its depositors and every request public, with a proof of
  each epoch verified on Ethereum mainnet. It sits in Private execution alone; the note saying no design hides only the
  logic is removed, and the Private execution definition says logic can be hidden with the parties and amounts or on
  its own. Contributed in ei-digitalassets#43, checked against Orion's docs, code and Ethereum mainnet (7 December
  2026). Refs Ethereum-Institutional/ei-digitalassets#44 (map change).
- **Quantum (minor):** brought up to 7 December 2026. The roadmap shows the Ethereum Foundation's post-quantum goal
  moving from December 2029 to before the end of 2027, Hegotá being cut to what accounts need for post-quantum
  signatures (scope due 17 December 2026), and a redrawn plan-and-threat figure; the AI cryptanalysis section carries
  the US joint statement and the NCSC statement of December 2026; the ledger page adds contracts that trust a
  signature (ecrecover); the institution page adds Executive Order 14412.
- **Networks (patch):** the studio theme, with an Architecture menu above the map and a guided tour of
  permissioned and permissionless consensus, the three permissionless bands and the Public, Consortium and Private
  circles. The Consortium and Canton texts say that a consortium which opens its ledger for reading stays a
  consortium: no outsider can run a validator that checks the ledger and refuses an invalid change. Swift shared
  ledger, Besu private chains and Jurisdictional start collapsed; click one to show its participants. On desktops the
  whole map fits on one screen: the wide layout is redrawn on a landscape canvas and sized to the screen, with its text
  40% larger. Regions no longer collapse; only the participant circles open and close. The bar above the map is now a
  title with a one-line subtitle and the controls beside it; the north-star statement opens from "Why Ethereum
  mainnet is our north star" and links to the Adoption map. The three permissionless settings are drawn as nested
  dashed rounded boxes inside Public. The tour now leads with permissionless consensus, Bitcoin's probabilistic
  finality and Ethereum mainnet, opened to show its institutional participants and then its attributes. Fix: network pills such as
  Ethereum mainnet no longer stay faded after an Architecture view is cleared or the tour ends.
- **Taxonomy (patch):** `theme: studio`, the website designer's look on our layout: brand-teal circles with
  light fills, plain sans map labels, soft cards and an edge-to-edge map on phones, with the designer's
  zoom shell (toolbar, breadcrumb, pinch and Ctrl + scroll, double-click a circle to zoom to it, full screen), a Regime
  dropdown above the map and a fifteen-step guided tour for newcomers (digital money first, the cash leg, commercial
  bank money and stablecoins, what counts as money, the BIS money tests as an example lens). The four issuers are drawn
  as rounded boxes, since they group by who issues rather than name a category.

- **Scenarios (minor): two planned scenarios.** Grey, in-progress tiles and pills, pages not written yet: "Credit lines
  underwritten from attested data" in Cash moves ∩ Credit is extended, in a new band, Lend against a record (cash lent
  with no asset pledged; `PENDING-CHANGES.md` M106), and "Trade receivables" in the center, in Finance and
  collateralize (M107). New pictograms `credit` and `receivables`.

- **Scenarios (minor): an event contract on a central bank rate decision** (owner, 25 November 2026). A treasurer hedges
  a rate rise with fully funded units that pay one unit of cash if the central bank raises its rate: the issue (cash
  locked, a complete set out), the trade (cash against units in one transaction, a DvP) and the payout after the
  exchange records the outcome, beside the federal funds futures and overnight index swaps banks use today. Where it
  stands: exchange-listed rate-decision contracts (ICE Futures U.S., Kalshi through clearing members and brokers), and
  tokenized forms not on an Ethereum chain (Kalshi on Solana, Polymarket on Polygon PoS). A new `event` pictogram. The
  index map's Cash moves and Asset moves circles grow from radius 175 to 190 and the Credit circle moves down 30 units,
  so the new pill sits clear of every line; every scenario keeps its region.
- **Taxonomy (patch): event contracts named in Derivatives** (owner, 25 November 2026). The Derivatives circle gains the
  sub-line "event contracts" and two sentences: event contracts pay a fixed amount if a defined event happens and nothing
  if it does not, and where they end and wagers begin differs by jurisdiction; sourced to ICE Futures U.S.'s
  rate-decision contract specification and the CFTC's interim final rule on casino-style gambling. No lens changes (the
  CFTC's broader rules are proposals). Treated as a wording addition, without a public issue (owner, 25 November 2026).
- **Interoperability (patch):** the EEZ's Ethereum mainnet stress test (single ECDSA signer) and no rollup-to-rollup
  calls yet; Puffer UniFi's roadmap (mainnet Q4 2026, synchronous composability Q2 2027), its TEE fallback to the
  seven-day dispute process and its EIP-7702 demo.

- **Interoperability (patch):** synchronous composability named in "Acting across chains in one step", the "Both legs
  settle together" row and the EEZ summary, with an Ethereum Research forum source; Puffer UniFi added as a second
  synchronous composability design (testnet only; its Signal Service not yet deployed).
- **Interoperability (patch):** the EEZ reads "partly" for both legs together (inclusion through a block builder's
  bundle or the composer; consumption not guaranteed); Puffer UniFi's reliance on validators opting in, not yet built.

- **Privacy (patch): scope widened** (owner, 25 November 2026). A design is in scope if it runs the EVM, if Ethereum
  mainnet verifies its state, or if Ethereum mainnet verifies a proof that bounds its bridge to it, so Miden (non-EVM,
  bridged through Agglayer) is in. Documented in `CLAUDE.md`, the Privacy README and `held.yaml`.
- **Privacy (minor): Miden** (7 December 2026), at the center: private accounts and notes proven on the device with
  STARKs, only commitments on chain; an invite-only partner mainnet since 26 October 2026, to be reset before a public
  mainnet. Ethereum mainnet verifies Agglayer's pessimistic proof for its bridge (rollup 30), not its transactions, and
  the notes say so. The legend now reads "Live on an EVM ledger, a Layer 2 that settles on Ethereum mainnet, or a chain
  bridged to it by a proof Ethereum mainnet verifies".
- **Interoperability (minor): a new page** (D59) and a new page kind, `grid`. How an asset, a payment or a message on
  one ledger becomes usable on another: a grid of who a route relies on (the issuer or an operator; an outside
  committee; each ledger checks for itself) against whether both legs settle together, with fifteen routes from their
  own documentation: Axelar, Chainlink CCIP, Circle CCTP, Hyperlane, LayerZero and Wormhole; IBC, ERC-7888, a rollup's
  own bridge, OP Stack interop and Polygon Agglayer; a hash time-locked swap, Consensys CLIP, the Eurosystem's Pontes
  and the Ethereum Economic Zone. Configurable routes are dashed bars; a diamond marks routes that work only within one
  family of chains; a phone layout transposes the grid. Focus on filters and a preset for settling two legs across
  ledgers. Menu and home card after Architecture.

- **All Venn and grid pages (patch):** the pin bar says "Click outside the map", not "outside the circles", so it reads
  right on the grid page too.

- **Taxonomy (minor): ISO 22739 lens.** A new standard-setter lens reads the map through ISO 22739:2024, the
  international vocabulary for blockchain and distributed ledger technologies: three groups (cryptocurrency, security
  token, utility token), notes for non-fungible tokens and for the terms ISO does not have (stablecoins, CBDCs,
  tokenized deposits, tokenized real-world assets), and the point that ISO's technical crypto-asset reaches every circle.
  Definitions are paraphrased and cited by clause. Digital Assets adds that ISO's digital asset is broader than the map's.

- **Taxonomy and Scenarios (patch): November regulatory review.** Hong Kong SFC lens: the Virtual Asset Services
  Legislation (Amendment) Bill 2026, gazetted 20 November 2026. UK lens: the Cryptoassets (Miscellaneous Amendments)
  Regulations 2026 made as SI 2026/1219 (18 November 2026). MiCA lens: USDC classified as the first significant
  e-money token (EBA, 14 October 2026). Switzerland lens: Project Helvetia until at least June 2028. ADGM lens: FSRA
  Consultation Paper No. 8 of 2026. Repo and Collateral mobility scenarios: the Eurosystem accepts DLT Pilot Regime
  assets as collateral from June 2027 (ECB, 23 November 2026); Collateral also notes Project Guardian's tokenized
  collateral framework (industry, non-binding).

- **Networks (major): Sovereign becomes Jurisdictional; Consortium sourced; Project Agorá from the BIS report**
  (ei-digitalassets#42). Consortium gets a sourced definition (Buterin 2015; MAS and BIS 2023; BCBS Working Paper 44;
  Swift) and the sub-label "a pre-selected group, admitted by agreement". Sovereign is relabeled Jurisdictional, the
  BIS's own term, and covers currency areas; its ETHBEAT sources move to Permissioned consensus. Project Agorá is
  rewritten from the BIS report of 27 May 2026 (linked jurisdictional and unifying ledgers, Besu with QBFT, Paladin; the
  July 2026 real-value test), and its central bank badges say "on linked ledgers". Private says it means closed. The
  intro and top definition sort by who may transact and run a node. Sources added to Private, Permissionless consensus,
  Dynamically Available, Fully Permissionless and Network of Networks; two breadcrumbs fixed. Privacy: Paladin's notes
  cite the BIS. Adoption: the Typical consortium lens notes that an operator-run consortium reads lower on who can stop
  the ledger. No circle or badge moves.

- **Architecture (minor): independent risk assessment, and how vendors are presented.** A new due diligence page,
  Independent risk assessment and monitoring (16 questions), under a new group, Risk, ratings and third parties: rating
  agency assessments, risk scores and real-time risk indicators, cybersecurity ratings and an institution's own
  framework, used at primary issuance, onboarding, screening, in real time and at review. D9.1 becomes Independent
  assessment of tokens, protocols, ledgers and counterparties, with what is assessed, the kinds of assessment and when;
  D13.2 adds thresholds the institution sets for depeg monitoring; D13.5 covers external risk scores as models in use.
  The on-chain monitoring card names the same three examples as its page. Vendor examples are listed alphabetically,
  and the due diligence notice says how examples are chosen and how a provider can ask to be considered.

- **Taxonomy and Networks (minor; ei-digitalassets#41, IOSCO's 2026 tokenization report):** Equities holds tokens that
  are the share or an entitlement to it, held directly or through an intermediary, and the Trackers overlap maps IOSCO's
  three structures (price-only tokens sit there); Funds no longer called the fastest-growing; Fixed Income names HSBC
  Orion as a platform; the IOSCO lens gains its sources and an intro sentence; the FATF lens says shares; the Networks
  Public circle explains IOSCO's "public permissioned"; Robinhood's stock tokens described as OTC derivative contracts;
  the EIB's commercial paper on Clearstream D7; DTCC's tokenization service live since 28 October 2026.
- **Quantum (minor):** a design pass: the four sub-pages read as an article (numbered series strip, readable column,
  "On this page" list, one footer line per item, previous and next), the overview cards numbered; three diagrams (what a
  quantum computer can and cannot reverse; the plan beside the threat; the fix, every layer rebuilt on hashes); IOSCO's
  November 2026 quantum report added (the ledger's harvest-now-decrypt-later exception, the finance-sector timelines
  including the G7 roadmap, a regulator's threat range, the preparedness survey, a live cryptographic inventory);
  "STARK proofs" in place of "STARK rollups"; the Privacy page's ethereum.org link updated.

- **Privacy, Bermuda Bay (minor; ei-digitalassets#38):** partly post-quantum (notes and memos encrypted with X-Wing,
  ML-KEM-768 and X25519; proofs and signatures classical); spends signed per owner with Schnorr over Grumpkin, so no
  FROST server; issuer receipts for every settlement; account policies enforced by the proof; Safe-linked and
  EIP-7702 accounts with Safe-bound recovery and a viewing-key backup; private OTC; testnets as listed in the
  institutional docs (vendor-stated).

- **Privacy, Zama (minor; ei-digitalassets#39, from Zama's pull request #37):** partly permissioned (an issuer's own
  token can restrict holders to an allow list) and partly forced transfer (OpenZeppelin's ERC7984Rwa), so Zama joins the
  institutional wish list; a dedicated deployment beside a private or consortium EVM network, available by agreement
  under a commercial license (vendor-stated, none announced), read as partly self-operated, private, unshared and
  licensed; any wallet can sign; partly in production (BitGo custody, GSR's OTC trade); key-operator thresholds by
  action; ISO/IEC 28033-4 and the NIST MPTS 2026 preview in the technology note; no pauser or observer set today.
- **Taxonomy, South Korea FSC lens (patch; ei-digitalassets#36):** the intro adds the registration tests from
  20 August 2026 and the securities-register amendments of 15 January 2026; notes on stablecoins (the 4 March 2026
  government draft), securities (the draft FSC rules of 1 October 2026), tokenized deposits (Project Hangang phase 2),
  CBDC and other real-world assets (investment contract securities); no status changes.
- **Taxonomy, Japan FSA lens (patch; ei-digitalassets#35):** the intro adds the 2026 Act's promulgation (23 July 2026, Act
  No. 64), the penalties in force from 12 August 2026 and the commencement window; notes on foreign stablecoins (the
  equivalence test from 1 June 2026) and licensed stablecoins (JPYC and JPYSC with their dates, the trust-type backing
  rule); no status changes.
- **Taxonomy, India lens (patch; ei-digitalassets#34):** the intro adds crypto-asset reporting under section 509 and
  rules 241 to 244 with the section 446 penalties, the Common Reporting Standard's coverage of crypto-assets and CBDC
  accounts, FIU-IND's guidelines updated on 8 January 2026 and its notices to 15 platforms, and the RBI's position on
  private stablecoins; notes on stablecoins, CBDC (pilot dates, tokenized certificates of deposit, Demat 2.0) and
  tokenized securities (SEBI's Demat 2.0 pilot); no status changes.

- **Taxonomy, Hong Kong HKMA lens (patch; ei-digitalassets#33):** the intro cites the updated custody guidance of
  27 May 2026 and says EnsembleTX has settled between banks in tokenized central bank money since 2 November 2026,
  with 12 banks; notes on wholesale CBDC, tokenized deposits (the September 2026 green bond), licensed stablecoins
  (HKDAP on Ethereum mainnet since 12 August 2026, issuer-stated; the HKMA's relief for banks) and bonds (four
  tokenized green bond issues, tokenized Exchange Fund Bill trials, CMU OmniClear); no status changes.

- **Taxonomy, Hong Kong SFC lens (patch; ei-digitalassets#32):** the intro corrected (secondary trading of tokenized
  SFC-authorized products began on 26 October 2026 under the 20 April framework, each product approved case by case)
  and the advisory and management conclusions of 26 May 2026 added; notes on funds, Relevant Stablecoins (knowledge
  assessment waived only for stablecoin-only clients; fund holdings outside the over-10% rules), tokenized deposits,
  bitcoin and ether as the only virtual-asset margin collateral, perpetual contracts and tokenized gold; "licence"
  corrected to "license"; no status changes.
- **Taxonomy, Singapore MAS lens (patch; ei-digitalassets#31):** notes brought up to date from MAS's own papers: the draft
  stablecoin amendments (trace, freeze or burn; FIDReC membership; designation of systemic stablecoins and delisting),
  the interim Group 1 capital treatment for cryptoassets on permissionless blockchains, BLOOM with Bank Negara Malaysia
  and the Bank of Thailand, and a new wholesale CBDC note (the tokenized MAS Bills trial and Project Simbolon); no
  status changes.

- **Identity (patch; ei-digitalassets#30):** the T-REX (ERC-3643) entry says that in the reference contracts any one
  agent can mint, burn, freeze, pause, force a transfer or recover a wallet on its own and only the owner appoints
  agents, so the controls are as strong as the way the owner and agent keys are held; sourced to Tokeny's reference
  contracts.

- **Identity (minor; ei-digitalassets#29):** cross-links between the Identity, Privacy, Architecture and Scenarios maps
  ("Read alongside" and "See also"); new sections on identity and privacy, reaching liquidity with controls intact, and
  checks off the ledger with a record on it; on-chain identity stated as supplementing KYC, KYB and KYA; Bhutan named as
  the counterexample among national schemes, with a house view that institutions can make the case for schemes on a
  public ledger; DNS rewritten as a supplement that rarely suffices alone; the narrative as a categorized list with
  pictograms. Privacy gains "Permission comes from identity".

- **Public mirror (minor):** this repository now carries Architecture and Scenarios at the high level only: the
  Architecture page shows the areas from the clients to the ledger, and the Scenarios page the map, the bands and the
  role filter, with every area and scenario opening on ethereuminstitutional.org.

- **Readability, third batch (patch):** 40 section and item texts of 90 words or more show their opening sentences, the rest word for word behind "More" (Identity, Privacy, Quantum, Adoption, three scenarios); Adoption's independent assessments and Project Acacia fold under one "More" (owner, 15 November 2026).
- **Readability, second batch (minor):** Adoption dials show a plain verdict for every ledger reading above the measured figure, with reading terms (HHI, finality, builder, filtering) explained on hover; Privacy designs and Identity mechanisms open to short labeled lines (what it hides or is, what you trust, what the issuer keeps, where it runs), the full description folded beneath; four Identity pills named by what they do: Readable signatures (EIP-712), Contract signatures (ERC-1271), T-REX (ERC-3643), Transfer checks (ERC-7943) (owner, 15 November 2026).
- **Readability, first batch (minor):** the home page groups the maps under three questions (what digital assets are; where they run and what you can trust; what institutions do with them), Web3 first, and the menu follows the same groups; the amber "Under development" banner is removed from every page (the due diligence pages keep only "Vendor names are examples, not endorsements."); intros cut to about two sentences on Adoption, Identity, Architecture, Scenarios, Web3 and Quantum, the argument moved behind the "Why…?" or "More" link; Privacy shows six key filters with the rest under "More filters"; Architecture says "Show all details" and "Hide details", names flows without codes and shortens "How to read it"; scenario tiles show short role names and each scenario explains its arrows once (owner, 15 November 2026).
- **Privacy (minor):** two designs added, Privacy Boost (Sunnyside Labs; OP Mainnet, Base, Ink, Soneium) and Tacit Pay (Ethereum mainnet, Base, Robinhood Chain, MegaETH). Facts cross-checked against ETHBEAT's privacy reviews and confirmed in primary sources: Tornado Cash's anonymity set counts unspent deposits (now medium) and its commitments are not post-quantum; stealth addresses: Umbra and Fluidkey do not use the ERC-5564 and ERC-6538 contracts, with Umbra's screening, toll and Fluidkey's and Cloaked's resolvers; Privacy Pools fees, tokens, production chains, label inheritance, upgrade Safes, the v2 ragequit cap and the March 2026 root incident; Railgun's live date (8 May 2022), vote timetable, verification keys and Chainalysis screening list; Zama's KMS thresholds and value held (now USD 10–100 million).
- **Quantum, November update (minor):** the falling cost of Shor's algorithm (Google, March 2026; the zero-knowledge proof published in place of the circuit; ECDSA.fail), open AI cryptanalysis challenges on Ethereum's curves with no curve broken, EIP-8141 scheduled for Hegotá, the published odds of a capable machine, and the strawmap of 2 November 2026 with All Core Devs call #191 of 12 November on accelerating it.
- **Footers, all maps (patch):** one text everywhere, the house-view note and the license, with the reading dates, method and "in preparation" removed from the Web3, Privacy, Identity, Architecture, Quantum and scenario footers (owner, 14 November 2026).
- **Breadcrumb (patch):** on Quantum and scenario sub-pages the eyebrow's last part links back to the overview.
- **Footers (patch):** the version line sits on its own line under the footer on every page; the Networks footer drops the framework attribution and the Adoption footer the reading dates and method, so both carry only the house-view note and the license (owner, 14 November 2026).
- **Taxonomy footer (patch):** carries only the house-view note and the license; the sentence on how token badges were chosen is gone, as on the Networks map (owner, 14 November 2026).
- **Networks, At a glance chart (minor; public issue ei-digitalassets#28):** clicking a network shows fact rows (native asset, consensus, smart contracts, confirmed in, final in; for Ethereum Layer 2s the ETHBEAT stage, linked, and the proof system) and seven three-step scales, most restricted to most open: read, transact, deploy contracts, validate, change the rules, fee recipients, settlement finality. A ? gives each row's definition; a + opens the network's note and sources; "Not applicable" where a right does not exist. Settlement finality leaves the Architecture menu, which now filters only Layer 1, Layer 2 rollup and sidechain. Rollups are hard-final once their batch's Ethereum mainnet block is final, the challenge window governing only withdrawals; probabilistic chains show the common convention, never absolutely final. Descriptions trimmed where the chart says the same. Fees, governance and admission researched for Bitcoin, Canton, Hyperliquid and Polygon PoS.
- **Networks, Polygon PoS (minor; public issue ei-digitalassets#28):** moved to public permissioned consensus: validators apply, are scored, reviewed and interviewed, and wait for a seat, and admission by selection is permissioned; it would return to quasi-permissionless if admission were again set by an objective on-chain rule.
- **Networks, inclusion rule (minor; public issue ei-digitalassets#27):** a network is shown if institutions can use it as infrastructure (a regulated or licensed issuer's stablecoin or tokenized asset on it, or regulated institutions settling on it) or it is the clearest live example of a region, and Dogecoin, Monero and Zcash leave the map. Replaces the ten largest native assets by market capitalization; the footer no longer states an inclusion rule.
- **Layer 2 profiles (patch):** Base, Arbitrum One and OP Mainnet carry their ETHBEAT profiles (stage, proofs, upgrades and exit, forced inclusion, operator).
- **Identity (patch):** two items under AML, financial crime and the travel rule: freezing before the holder moves, and the questions only regulators can settle.
- **FOCIL removed (patch):** no longer named on the Stake ETH scenario, the Adoption page's inclusion dial and top level, or the Privacy page's frame transactions item, until its upgrade is settled (owner, 13 November 2026).
- **Taxonomy panel (patch):** the definition panel changes on a click, not on hover; click outside or press Esc to clear. **Sources (patch):** on the Taxonomy, Networks, Privacy and Identity maps the panel's sources sit behind a closed "Sources (n)" line, and each regulatory lens now shows its own sources there (issue ei-digitalassets#26).
- **FX PvP scenario (patch):** legs locked only by a Permit2 witness transfer; the point of no return is a final, executed release; the issuer's signed EIP-712 acceptance before release; refunds per leg, by the operator before release and anyone after expiry; the release key's forms and the escrow's governance; new open questions on failures before funding and on chain choice; the implied rate visible from the transfer amounts (issue ei-digitalassets#25).
- **Project Acacia (patch):** the Reserve Bank of Australia's final report (May 2026) cited in the Taxonomy's Deposit Token and Wholesale CBDC circles, the Networks Settlement finality lens (a central bank's view of permissionless finality beside Ethereum mainnet's economic finality), the Adoption map (one ERC-20 implementation across EVM ledgers; the caution about permissionless ledgers) and the repo scenario (liquidity across ledgers) (issue ei-digitalassets#24).
- **Networks and Taxonomy, deployments (minor):** Ethereum mainnet lists the twenty largest issuers with live deployments plus five notables (Morgan Stanley, Mercado Libre, Interactive Brokers, DBS, Crédit Agricole and the State of Wyoming added; five smaller fund managers leave the mainnet circle and keep their other-chain badges), Base gains Shopify and S&P Global Ratings, Arbitrum One gains Robinhood; the Taxonomy draws JPYSC, EURCV, EURXT, EURR, PYUSD and SoFiUSD under the JP, MiCA and GENIUS lenses and draws BUIDL under the US SEC lens and JPMD under GENIUS (issue ei-digitalassets#23).
- **Identity, registries and trust lists (patch):** "DNS is a weak anchor" records the market's move toward did:web and did:webvh (Switzerland's e-ID on did:webvh; Sovrin dissolved, its mainnet a read-only archive) with the primary notices; the provider questions ask which trust list recognizes an issuer and who is liable (eIDAS Articles 22 and 13, the HKMA issuer register, ERC-3643's trusted issuers) and cite OpenID4VP 1.0; FATF's line between a reliable independent source and third-party reliance; a new item on what has survived in practice (the Web of Trust Map's counts; Bhutan's National Digital Identity Act 2023 and Utah SB 260 in law); vLEI on KERI and ACDC without a blockchain; the Bitstring Status List's herd-privacy minimum on the revocation facet; EBSI on Hyperledger Besu in the EU wallet badge; an intro rewritten around the institution's position: a ledger lets any two keys transact, an institution must know its counterparties, Ethereum mainnet supports both through permissioned tokens and protocols, with several standards for KYC, KYB and KYA and the digital identity schemes as the closest relatives (issue ei-digitalassets#20).
- **Privacy, not only quantum (patch):** a new item under "Confidentiality that has to last" and a line on the Post-quantum facet say that new mathematics can weaken privacy cryptography without any quantum computer, with the July 2026 AI-found attack on the HAWK lattice signature candidate (withdrawn from NIST's process the next day) and Ethereum researchers' October 2026 warning on lattices; the Quantum algorithms page's AI item carries the same demonstration and sources.
- **Identity and Privacy, folded tiles (patch):** the items under both maps fold behind their titles and open on a click, and Focus on shows the presets with every filter group behind one closed "All filters" summary; the Identity intro drops its "reading as of" sentence.
- **Stake ETH (patch):** exits by either key (the operator’s signing key, with pre-signed exits valid across forks since EIP-7044, or the withdrawal address since Pectra), with the ETH only ever going to the withdrawal address; the Electra slashing arithmetic (1/4096 at once, the day-18 correlation penalty at three times the slashed share) as the protocol’s case for spreading stake; the 256 ETH an epoch entry and exit churn, the 27-hour withdrawability delay and the sweep; the withdrawal address set once and checked before signing; an open question on block inclusion, relays and FOCIL. **ASIC lens:** 7 October 2027 is the deadline for platforms already operating, not for all applications. **Adoption:** the intro says what decentralization gives an institution (10 November 2026).
- **Navigation on a phone (patch):** under 700px the ten page links fold behind a menu button that names the current page and opens a list; a tap outside or Escape closes it. Desktops keep the row of links (10 November 2026).
- **The Ethereum Foundation’s primer for governments** (July 2026) cited where it states the positions the maps already hold: the adoption thesis and the Foundation’s holding (Adoption), the permissionless spectrum and the Canton reading (Networks), the layer-by-layer internet parallel (Web3), ERC-8004 and x402 as open standards (agent payments scenario), decentralized identifiers and verifiable credentials (Identity), the three-phase post-quantum path (Quantum). **Developers:** every lens reads Electric Capital’s live dashboard (monthly active developers, 9 November 2026) instead of the 2024 report: Ethereum 8,705 (EVM stack 13,391), Stellar 4,300, Solana 2,719, Bitcoin 2,560; the Foundation’s about 11,000 EVM developers (May 2026) cited beside it. **Networks:** Amundi (tokenized euro money market fund share class, December 2025) and Mastercard (stablecoin card settlement, June 2026) join Ethereum mainnet’s participants. **Identity:** Bhutan NDI, the first national scheme anchored on Ethereum, joins the schemes box in Ethereum blue, with the exception stated in the box and the narrative; the schemes are named with their two-letter country or region code and sorted by it (AE, BT, EU, HK, SG, then the ICAO standard) (10 November 2026).
- **Networks, Settlement finality lens (minor):** a new architecture lens marks each network by finality model (economic with slashable collateral; declared on a trusted or elected set without collateral; probabilistic), with notes giving time to finality, what an attacker loses, production clients and the longest halt; the Ethereum mainnet, BNB Chain, Solana, TRON, XRP Ledger and Canton badges carry the halt, client and penalty facts. **Adoption:** a section mapping OpenZeppelin’s six risk dimensions to the eleven dials, and its March 2026 figures as a dated second source in the Ethereum mainnet, Solana and Canton notes, with the disputed Solana genesis share shown both ways. **Quantum:** where the six assessed networks stand on post-quantum preparation (10 November 2026).
- **Jurisdiction lenses named for their regulators (patch):** Japan (FSA), South Korea (FSC), Mainland China (PBoC), India (CBDT and FIU-IND) join the lenses already named for a body, and Switzerland FINMA and El Salvador CNAD carry the body in their short labels; MiCA and the GENIUS Act keep the law in the title and name the bodies in the intro (the EBA, ESMA and national authorities; the OCC, the banking agencies, the states and the Treasury). India, Japan, South Korea and MiCA, which had no sources, now cite the tax department's definition and FIU-IND, the FSA's record of the Act enacted 15 July 2026 that moves crypto-assets into the Financial Instruments and Exchange Act, the FSC's releases on the user protection act, its enforcement decree and its September 2026 tokenization roadmap, and the Regulation on the Publications Office; China cites the notice of 6 February 2026 itself and corrects its issuers to eight departments (10 November 2026).
- **UK lens (patch):** the second statutory instrument (the Cryptoassets (Miscellaneous Amendments) Regulations 2026, laid 15 September 2026, before Parliament in November) and its exclusions (temporary settlement, UK qualifying stablecoin payments and transfers, backing assets, CSD safeguarding, proprietary trading and market making, technical interfaces to a decentralised protocol), the FCA’s draft guidance on them (CP26/36, open to 18 November 2026), FG26/6 (a permissionless ledger is not outsourcing) and GC26/7 (DeFi guidance for regulated firms); new or extended notes on native cryptocurrencies, stablecoins (the e-money boundary), licensed and unlicensed stablecoins, securities and governance tokens, draft items marked as under consultation; the lens is now named for the FCA like the other jurisdiction lenses (10 November 2026).
- **Hong Kong lenses (patch):** the SFC and HKMA lenses now cite the regulators' own texts instead of a law firm: the SFC circulars of 2 November 2023 (tokenization wrapper, see-through complexity, no professional-investor-only restriction, bearer tokens on public permissionless networks), 20 April 2026 (primary dealing and secondary trading of tokenized SFC-authorized products) and 27 May 2026 (Relevant Stablecoins), the FSTB and SFC consultation conclusions, Policy Statement 2.0, Re Gatecoin (cryptocurrency is property), the Stablecoins Ordinance and the HKMA's explanatory note, the HKMA's 20 February 2024 circulars on tokenized products and digital asset custody, the Basel crypto-asset rules in force 1 January 2026, the Project Ensemble page and the Digital Bond Grant Scheme guideline. New notes on securities, funds, real estate, collectibles, IP, native cryptocurrencies, precious metals, fixed income and licensed stablecoins (10 November 2026).
- **Issue templates:** four templates for the public repository (propose a map change, report a factual or source error, suggest something to add, report a display problem) replace the single taxonomy template, and the pull request template asks for the why, the changelog entry and the check (10 November 2026).
- **Networks, Stage 2 rule:** an Ethereum Layer 2 is read as permissionless consensus only at Stage 2 of ETHBEAT's (formerly L2BEAT) Stages framework, when its operator can do no more than delay; the Permissioned and Permissionless definitions, the Base, Arbitrum One and OP Mainnet notes and the Layer 2 rollup lens say so, with each rollup's Stage on 10 November 2026 (all Stage 1; no badge moves). Sources moved to ETHBEAT's pages and framework post ([ei-digitalassets#11](https://github.com/Ethereum-Institutional/ei-digitalassets/issues/11), 10 November 2026).
- **Networks column:** participant rows of expanded circles no longer cover the sub-label (9 November 2026).
- **FX scenario:** re-sequenced to quote, lock by signature, finality and checks, release, off-ramp; an orchestrator and a liquidity provider as actors; Permit2 witness transfers in the standards (9 November 2026).
- **Networks, permissionless first and responsive (minor):** Permissionless consensus on the left of the wide map and on top of the phone column, Public spanning both; **Web3**, the **Scenarios** map, **Privacy** and **Identity** fit a phone's width, and the check renders every page at phone width too (9 November 2026).
- **Taxonomy, responsive (minor):** the wide map stays on desktops; under 900px the page draws a column read top to bottom (Digital Money with Tokenized Currencies first, Tokenized Real-World Assets with Financial Instruments first, Other Crypto-Assets) that fits a phone's width. A chosen lens is named in a strip at the top of the map and the map scrolls into view; `#lens=<id>` deep links; the licensed pill stretches down the Stablecoins band under a licensing lens (9 November 2026).
- **Standards:** ERC-8226 agent mandates named in the Identity map's Know Your Agent badge and the AI agent payments scenario; ERC-8320 asset claims in the Identity narrative and three scenarios; ERC-7943 on the cash-leg scenarios (9 November 2026).
- **License:** content CC BY-SA 4.0, code MIT (was CC BY-NC-ND 4.0; 9 November 2026). **Sources:** travel rule material cites FATF, 31 CFR 1010.410(f) and a regulator's newsletter instead of a vendor's blog; the CLARITY Act vote cites the Congressional Record; the Architecture staking component cites the March 2026 SEC and CFTC interpretation. **Privacy:** the Tornado Cash criminal case added to the US section; the EU AML Regulation citation verified. **Adoption:** the intro states cause and effect in third person and each scored lens carries a dated adoption fact (D57). **Scenarios:** Stake ETH, the eleventh scenario, and a custodian or staking provider role. **Taxonomy:** two Australian lenses, ASIC financial product and AUSTRAC virtual asset. **Architecture:** three validator operator questions (fee recipient, exits since Pectra, compounding and consolidation). **Wording:** neutral Canton reading and Quantum card; contribute blocks point to issues.
- **Identity map, post-quantum facet:** a Post-quantum facet in Focus on reads all 28 mechanisms (classical today; a ledger record exposed through its keys; not stated; ERC-1271 accounts partly post-quantum because the contract can replace its verifier), the issuer preset picks it, and a narrative item says what a quantum computer breaks in identity and links to the Quantum pages (7 November 2026).
- **Scenario pages, layout:** an at-a-glance strip under the title (what moves, who is in it, the atomic transactions, the money, the asset, the checked date, all derived from the data); the steps as a numbered list beside the diagram, each opening to its text and standards and lighting its row; tokens, standards, the narrative sections and sources as collapsible blocks that start closed; the ten intros shortened to about 90 to 115 words (owner, 7 November 2026: the pages were busy). Same data, no words removed from the blocks.
- **Banner and tags:** every page's notice is now the same two lines, "Under development. For discussion only; not legal advice." (owner, 7 November 2026: simplified), and the "in progress" tag comes off Scenarios, Architecture, Privacy, Identity and Quantum in the navigation and on the landing cards; the scenarios index no longer distinguishes written from planned, since all ten are written.
- **Quantum, November 2026 update:** the community’s own threat estimate (ethereum.org: the end of the decade at the earliest, about 1,200 logical qubits; the Ethereum Foundation’s post-quantum team: early to mid 2030s, not imminent; its researchers at Devcon India: 2029 earliest, 2032 expected, three years earlier than before) beside the regulators’ deadlines on the roadmap and institution pages; coordination as the bottleneck, with 2028 the earliest on the current upgrade cadence; leanXMSS and leanVM for validators, a lean adaptation of SPHINCS+ for accounts, and the L1’s choice of hashes over lattices; seed phrases survive the migration, the emergency plan (proof of seed) and what it does not cover (MPC custody), and bunker mode for exposed keys on the ledger page; coins nobody can move as an open question; and a new algorithms item on cryptanalysis by AI, a research view hedged as such. Sources checked 6 November 2026 (ethereum.org, pq.ethereum.org, IACR ePrint 2025/1332, Decrypt and Cointelegraph as secondary, the Devcon video).
- **Scenarios, Repo and reverse repo:** the second written scenario, a tokenized bond against a bank deposit token, intraday or overnight: six actors, eight steps with the opening and closing legs as atomic bands, margin and substitution between them, the default path at the closing; tokens from the taxonomy (deposit token, fixed income, fund units as alternative collateral, stablecoin and wholesale central bank money as alternative cash legs); standards (ERC-20, ERC-3643, ERC-7943, ERC-2612, EIP-3009, EIP-712, ERC-4337, ERC-7573) with the GMRA 2011 and its Digital Assets and Digital Bonds Annexes as a legal text; sections on why a public shared ledger, where it stands today (Kinexys intraday repo since 2020 and Broadridge's USD 8.0 trillion in July 2026, both vendor-stated; no live public-ledger repo named), variants and open questions. Sources checked 6 November 2026. The index links it.
- **Scenarios, AI agent payments:** the third written scenario, an agent paying for a service in a stablecoin within a mandate its principal controls: six actors (principal, agent, ledger and account, provider, facilitator, auditor), eight steps with the settlement as the atomic band (x402’s 402 flow, the mandate checked by the principal’s policy engine, an EIP-3009 authorization signed with EIP-712, the facilitator’s verify and settle, service delivered, ERC-8004 reputation, finality and revocation); tokens (stablecoin, deposit token as alternative money); standards (x402 under the Linux Foundation since 2 April 2026, EIP-3009, EIP-712, ERC-20, ERC-4337, EIP-7702, ERC-7715, ERC-8004); sections on why a public shared ledger, where it stands today (x402 Foundation, ERC-8004 live on mainnet since January 2026, banks’ view that a prompt is not a control), variants and open questions. Sources checked 6 November 2026.
- **Scenarios, Treasury management with tokenized money market funds:** the fourth written scenario: a group treasurer, an operating subsidiary, the deposit token issuer, the ledger with the fund’s dealing contract, the transfer agent and administrator, the auditor; eight steps with the sweep and the redemption as atomic bands (at par against a teller, or request and claim at the struck price), the position read every block, intra-group concentration, payments out; tokens (deposit token, fund units, stablecoin as alternative cash); standards (ERC-20, ERC-3643, ERC-7540, ERC-2612, EIP-3009, EIP-712, ERC-4337); sections on why a public shared ledger, where it stands today, variants (sweep by rule, stablecoin, several currencies, units as collateral) and open questions, with the fund’s own dealing and liquidity terms first. Sources from the register, checked 25 October to 6 November 2026.
- **Scenarios, Payments with tokenized currency:** the fifth written scenario, a cross-border supplier payment in a deposit token or a regulated stablecoin: payer, the firm on each side, the ledger, payee, auditor; eight steps (onboarding, invoice, funding, screening and the travel rule exchanged off the ledger, the transfer as the atomic band, confirmation and reconciliation from the event, hold or off-ramp, finality); tokens (deposit token, stablecoin, wholesale central bank money for the interbank leg); standards (ERC-20, EIP-3009, ERC-2612, EIP-712, ERC-4337) with the travel rule listed as a rule, not an ERC; where it stands today (Visa’s stablecoin settlement, Stripe’s acceptance, JPMD on mainnet, tokenized deposits on Swift’s ledger, Project Agorá); variants and open questions. Sources from the register.
- **Scenarios, FX payment versus payment:** the sixth written scenario, a euro tokenized currency against a dollar tokenized currency: the two parties, the two issuers, the ledger with a PvP contract, the auditor; eight steps (onboarding on both currencies, trade agreed, liquidity confirmed with no credit, each leg authorized, payment versus payment as the atomic band, finality, books and the off-ramp); tokens (deposit token, tokenized deposits on a multi-bank network, stablecoins, FMI token, wholesale central bank money); standards (ERC-20, ERC-2612, EIP-3009, EIP-712, ERC-4337, ERC-7573); where it stands today (Partior, JPMD, Fnality sterling, mBridge’s FX PvP pilot and MVP, Agorá with eight central banks, USDC and EURC), five variants and five open questions. Sources from the register.
- **Scenarios, Securities lending:** the seventh written scenario, a tokenized bond lent against tokenized collateral: lender, agent lender or custodian, the ledger with a lending contract, borrower, registrar, auditor; eight steps (master agreement and eligibility, loan agreed, each leg authorized, the opening as an atomic band, margin, manufactured payments and substitution, recall and return as an atomic band with the default path, finality and record); tokens (fixed income as the security lent, equities as the usual one with no live program named, deposit token, fund units and stablecoin as collateral); standards (ERC-20, ERC-3643, ERC-7943, ERC-2612, EIP-3009, EIP-712, ERC-4337, ERC-7573); where it stands today (the pieces, not the program), six variants including a flash loan noted as a neighbor, six open questions. Sources from the register.
- **Scenarios, Collateral mobility and margin:** the eighth written scenario, tokenized fund units posted as margin: giver, collateral or tri-party agent, the ledger with a collateral contract, taker, the collateral token’s transfer agent, auditor; eight steps (agreement and schedule, margin call, selection, posting as an atomic band with the pledge and title-transfer forms, valuation, income, substitution and re-use, variation margin, release or enforcement as an atomic band, finality and reporting); tokens (fund units, bonds, deposit token and stablecoin as cash margin); standards (ERC-20, ERC-7943 for the lock and the enforced transfer, ERC-3643, ERC-2612, EIP-3009, EIP-712, ERC-4337, ERC-3156 for the flash-loan refinancing variant, ERC-7573); where it stands today (bank-run and market-infrastructure collateral programs, exchange collateral, no clearing house named), six variants and five open questions, with what a lock is in law first. Sources from the register plus ERC-3156 (checked 6 November 2026).
- **Scenarios, Fund subscription and redemption:** the ninth written scenario, a subscription and a redemption in a tokenized fund: investor, cash token issuer, the ledger with the fund-share and dealing contracts, transfer agent and administrator, the fund, auditor or depositary; eight steps (onboarding, the order with the cash, the cut-off and the net asset value, issue as an atomic band, holding and secondary transfers, the redemption order with the units, cancel as an atomic band, register and audit); tokens (fund units, stablecoin, deposit token); standards (ERC-7540, ERC-3643, ERC-20, ERC-2612, EIP-3009, EIP-712, ERC-4337); where it stands today, five variants (constant-price, cut-off, nominee, drawdown fund, treasury) and six open questions, with the register model first. Sources from the register.
- **Scenarios, Corporate actions and distributions:** the tenth written scenario, a distribution and a redemption on a tokenized security: issuer, registrar or paying agent, the ledger with a distribution contract, holder, cash token issuer, auditor; eight steps (announcement and record block, entitlement fixed at the record block, election as a signed message, funding, distribution to every holder as an atomic band, pass-through by nominees and on securities on loan, redemption as an atomic band, record and reporting); tokens (bonds, fund units with income as units or price, equities with no live program named, deposit token and stablecoin as the cash); standards (ERC-20, ERC-3643, EIP-712, EIP-3009, ERC-2612, ERC-4337, ERC-7573); where it stands today, six variants (income as units or price, reinvestment, splits and rights, tenders, votes, cash on another ledger) and six open questions, with who holds at the record block first. Sources from the register. All ten scenarios on the index are written.
- **Identity, live:** the in-progress tag comes off the navigation entry (owner, 6 November 2026). The revenue proposal ("From cost center to revenue") moves off the page to `data/identity/held.yaml`, held for a scenario or a brief; the page ends at providers and standards. The schemes box gains the ePassport chip standard (ICAO Doc 9303, Eighth Edition 2021; the issuing State's Document Signer and CSCA, the Public Key Directory), which the ZK passport proofs build on; the ERC-3643 badge names ONCHAINID precisely (the identity contract in the standard's reference assets, ERC-734 and ERC-735) with its sources (owner, 6 November 2026).
- **Identity map, first draft:** the Identity stub becomes a Venn map of three questions (Verified identity, Proof of control, Permission) with 27 mechanisms placed by the question each answers, six facets and an issuer preset, and narrative sections under the map (bearer assets and permissioned tokens, carrying a check onto the ledger, sovereign schemes, decentralized identity and the state, signatures, agents and devices, AML and the travel rule, a revenue proposal marked in progress, choosing providers). Every claim carries a source fetched on 6 November 2026. Wording: blocklist and allowlist, never denylist; the blocklist badge is generic, with USDC and USDT as examples (owner, 6 November 2026). Government and sector digital identity schemes (Singpass, UAE PASS, iAM Smart, the EUDI Wallet) sit in their own box under the ledger box, because they do not run on a shared ledger and are digital identity rather than decentralized identity (owner, 6 November 2026). No second-model check: the owner reviewed the built page and waived it for this first draft (owner, 6 November 2026).
- **Venn maps, labels:** the build now checks every main label line against its circle's border, as it did sub-labels; the Identity map's two big labels run on two lines, centered in each circle's own lune. `facets_noun` in `site.yaml` sets what the sidebar calls a badge (mechanism on Identity, design elsewhere).

- **Pending-changes batch 2** (`PENDING-CHANGES.md`; owner-reviewed on the built pages, no second-model check for map batches since 6 November 2026):
  - **Networks, dynamically available and Ethereum mainnet (M14):** Casper FFG finality is reached when validators with at least two-thirds of staked ETH cast the required checkpoint votes, not whenever two-thirds is online (ethereum.org, Proof-of-stake).
  - **Networks, Ethereum mainnet (M15):** absent validators lose the rewards they would have earned as missed-attestation penalties; the inactivity leak applies only after more than four epochs without finality (ethereum.org, Rewards and penalties).
  - **Networks, Ethereum mainnet (M16):** the slashable offenses are named (two blocks for one slot, double and surround votes); an isolated slashing burns about 0.008 ETH of a 32 ETH validator at once and forces exit, and the correlation penalty makes a mass event severe.
  - **Adoption, Ethereum mainnet (M17):** the intro, cost reading and note separate a stall (one third of stake withholding votes, drained by the inactivity leak, not slashed) from reverting a finalized block (at least one third committed to loss by slashing). Cost level stays at 5 (owner, 6 November 2026: the dial measures the safety threshold, and reverting finality is slashable).
  - **Taxonomy, CBDC and Retail CBDC (M22):** e-CNY is no longer the plain retail example; both descriptions state that the PBoC has booked e-CNY in commercial bank wallets as bank deposits since 1 January 2026. The retail badge stays in Retail CBDC (owner, 6 November 2026).
  - **Adoption, Canton (M25; M23 in PR #91, renumbered because #93 took M23 for the Funds node):** the history note says what a Logical Synchronizer Upgrade pauses (24 hours of topology transactions; Daml transactions delayed seconds to minutes), that the CantonBFT upgrade scheduled for 8 August 2026 ran on 9 to 10 October after a CantonBFT issue surfaced on DevNet, and that BitGo could not set up Canton wallets for about 25.5 hours while transfers continued (BitGo status page); the resilience note adds the High-severity topology-fork bug 26-004, fixed in Canton 3.5.6 (24 June 2026). Readings and levels unchanged.
  - **Adoption, Canton, history reading (M25):** "last downtime 10 Oct 2026 (upgrade freeze)" in place of "4 scheduled halts, last Dec 2025": a topology freeze counts as downtime (owner, 6 November 2026); the 10 October switch sourced to the Canton Foundation's milestone record (issue 249).
  - **Networks, quasi-permissionless (M24):** the band's sub-line and description no longer say two-thirds must stay online: the paper's definition names no fraction, and each protocol fixes its own quorum, more than two-thirds in classic BFT designs and 60% of stake (80% in one round) under Alpenglow, which tolerates 40% offline (owner, 6 November 2026); sources added (arXiv 2304.14701, SIMD-0326); `definitions/networks/quasi-permissionless` follows.
- **Taxonomy, e-CNY:** two badges drawn only under the Mainland China lens (`only_under`): the retail e-CNY in Retail CBDC, the PBoC's own retail CBDC (2021 white paper: M0, a PBoC liability, legal tender), with its description stating that since 1 January 2026 the PBoC books balances in commercial bank wallets as the bank's deposit liability (interest-bearing, deposit-insured, in the reserve base; the deputy governor's article of 29 December 2025; Xinhua on the State Council site) and naming the tension with the circle's rule; and the wholesale use of e-CNY in Wholesale CBDC, on Project mBridge, where the PBoC is the exclusive issuer and redeemer (mBridge report, October 2022; pilot figures; cumulative volume and the e-CNY share from the same article). The lens gains a note per badge and its first two sources. Whether the retail badge stays in Retail CBDC, and the CBDC and Retail CBDC descriptions that cite e-CNY as the retail example, go to the next pending-changes batch (M22) (owner, 5 November 2026).
- **Badges, `label`:** `tokens.yaml` may set `label` to the chip text when two badges must read the same (e-CNY retail and wholesale); the id (`ticker`) stays unique, and the panel shows the label.

- **Pending-changes batch 1** (`PENDING-CHANGES.md`, found by the second-model checks of the Roadmap and Network choice foundations; checked as one batch before merge):
  - **Adoption, Ethereum mainnet (M1):** the rules reading no longer counts upgrades; the note says ethereum.org counted 16 by July 2025 and names Fusaka (3 December 2025) as the latest named upgrade, followed by BPO1 and BPO2; EIP-7607 added as the source for those dates.
  - **Adoption, Ethereum mainnet, resilience and rules (M12):** the finality threshold is stated as a share of staked ETH; only stake-weighted series estimate it, since validators hold different effective balances. The rules note's upgrade block is stated in staked ETH, not nodes. Levels unchanged.
  - **Networks, dynamically available and Ethereum mainnet (M2):** block production "can continue as participation falls, with empty slots for absent proposers", in place of "at any level of participation" (ethereum.org, Blocks).
  - **Networks and Adoption, Solana (M3):** Alpenglow replaces the consensus based on Proof of History and Tower BFT (SIMD-0326); the Validator Admission Ticket is 0.8 SOL an epoch, as the Solana Foundation's mainnet page states (SIMD-0357 proposed 1.6), close to the roughly 1 SOL of vote fees it ended; voting admission needs a registered BLS key and a place in the top 2,000 by stake; the Firedancer share is marked as not yet reconciled with post-migration voting.
  - **Networks, Layer 2 lens (M4):** exit and forced transactions are designed to run through Ethereum mainnet, subject to each rollup's contracts and governance, rather than "always"; L2BEAT's Stages framework added to the lens sources.
  - **Networks, Base (M5):** since the Azul upgrade (May 2026; Base's documentation and L2BEAT give different days) Base proves state with a TEE and ZK multiproof, not the OP Stack's fault proofs; 5 days with one proof since the Beryl upgrade (7 before) and 1 day with both; Base left the Superchain in March 2026 (Base documentation; L2BEAT).
  - **Adoption, contribute (M7):** "These eleven", matching the eleven properties.
  - **Networks, private (M13):** "use clients such as Besu" in place of "overwhelmingly choose Besu", for lack of an adoption-share source, and "private Ethereum-technology networks" (D34).
- **Taxonomy and Scenarios, CBDC status:** the CBDC circle calls the digital euro planned, not a pilot, and says CBDCs are placed there whatever ledger they run on, since the map groups money by who owes it and the digital euro's platform is centralized (ECB FAQ, 17 August 2026; owner, 2 November 2026); the Retail CBDC circle says distribution through an intermediary does not by itself change who owes the balance, while a balance the intermediary books as its own deposit is a bank deposit (BIS, 2021); the Wholesale CBDC circle states EI's convention, a token outside the central bank's existing accounts, with a link to RTGS and no token as a neighbor (owner, 2 November 2026); the DvP scenario's wholesale cash leg reflects Pontes, live since 21 September 2026, with finality on its DLT platform planned for 2027. Found while building the CBDCs Definition piece and in its second-model checks (2 November 2026); applied as an owner exception to batching.
- **Networks, Spiko:** the four Spiko entries cite the prospectus's 1 September 2026 edition, which adds Solana to the shareholder-register ledgers (eight); the address is mutable and has served earlier editions. Found by the second-model check of the money market funds Market piece.
- **Taxonomy:** the Equities ∩ Derivatives (tracker) description now covers trackers in any legal form (derivative contracts, certificates, debt securities), says the holder's rights arise under the instrument rather than the share, and that the overlap shows equity-linked exposure, not a single legal classification (SEC staff statement on tokenized securities, 28 January 2026; Robinhood and Backed issuer documentation; second-model check, 1 November 2026).
- **Taxonomy, Funds:** the income sentence separates the valuation convention (a stable-value fund seeks, without guaranteeing, a constant price; LVNAV deals at a constant price only within 20 basis points of its calculated NAV, so it is no longer grouped with CNAV; a VNAV price can fall as well as rise) from the income treatment (paid out, reinvested in units or accumulated). Per-product income mechanics and "the European norm" removed; the dealing sentence no longer assumes a cut-off and forward pricing for every fund. Sources added: Regulation (EU) 2017/1131, the Spiko prospectus (1 September 2026) and the Franklin OnChain prospectus (1 August 2026). Found by the second-model checks of the money market funds Definition piece and of this change (`definitions/checks/2026-11-01-tokenized-fund.md`).
- **Scenarios:** Treasury management reads "on each fund's dealing and liquidity terms; eligible holders may transfer units outside dealing hours", in place of "without a cut-off".
- **Adoption, Ethereum mainnet, who can change the rules:** the client-team block "weakens as client shares fall, and would end when no client's refusal could stop an upgrade from finalizing", rather than disappearing below a third of nodes, because the finality threshold is measured in staked ETH, not nodes (owner, 1 November 2026). Level unchanged.
- **Adoption, Ethereum mainnet, property rights:** balances change under the protocol rules through signed transactions and protocol operations such as validator withdrawals (EIP-4895), not through signed transactions only; no role or administrator key can freeze or seize a balance at its discretion; EIP-999 described as restoring the Parity library's code so dependent wallets could regain access. Found by the second-model check of the Roadmap and upgrades page 3; the level is unchanged.
- **Taxonomy:** the Fixed Income description says "Credit & Trade Finance", the node's name since 29 October, not "Loans & Trade Finance".
- **Decentralization is now Adoption** (`/adoption/`; `/decentralization/` redirects). The page leads with adoption
  following decentralization (a flywheel of public innovation) and adds a section, "Why decentralization drives
  adoption", citing TradeLens on Hyperledger Fabric (closed 2022). The eleven dials, lenses and weights are unchanged.
- **Taxonomy review with a colleague.** "Unlicensed" replaces "Unlicensed / higher risk" (the red hatching stays,
  sourced to Basel Group 2b); Algorithmic now means only mint-and-burn designs, so DAI and USDS are no longer called
  algorithmic; a new Synthetic Dollars circle (Ethena's USDe) sits in Other Issuers outside Stablecoins with a
  look-alike line. Other Crypto-Assets: Gaming (was Gaming Points), Loyalty & Access (Loyalty Points merged with
  Tickets & Memberships, lens statuses and notes merged), Utility & Infrastructure (DePIN, AI). Staking & Wrapped
  shows a "claim on" line to Native Cryptocurrencies while picked. Loans & Trade Finance is now Credit & Trade
  Finance; perps leave the Derivatives sub-label but stay in its definition.
- **Other Crypto-Assets as a ring** (Utility & Infrastructure in the center); Digital Art has NFTs as its subtitle;
  every subtitle now clears its circle's border, and the build checks it.
- **HSBC RedCoin (RCHKD)** badge in Commercial Bank ∩ Stablecoins, shown only under the HKMA lens (`only_under`),
  licensed under it (licence FRS02); the
  HKMA lens gains its first sources (the HKMA register and HSBC). The licensed circle now stretches towards the side
  its badges sit on.
- **New lens: US SEC "security"** (`lenses/us-sec.yaml`): the Commission's March 2026 interpretation (digital
  commodities, collectibles and tools are not securities; a security stays a security on chain), the January 2026
  staff statement on tokenized securities and the September 2026 Innovation Exemption for tokenized NMS stock, with
  sec.gov sources throughout.
- **Zcash:** the badge says some regulators list privacy tokens as prohibited, without naming one.
- **UK lens re-sourced from the FCA.** The lens had no sources; it now cites the FCA cryptoassets page, the
  regime's policy statements (PS26/9 to PS26/13, 30 June 2026), the stablecoin issuance rules (PS26/10) and the
  perimeter guidance (PS26/18, PERG 18). The intro names the Financial Services and Markets Act 2000 (Cryptoassets)
  Regulations 2026 (it said a 2025 order), the full application window (30 September 2026 to 28 February 2027) and
  what applies today (money laundering registration since January 2020, financial promotions since October 2023).
  Notes now say that overseas-issued stablecoins are qualifying stablecoins too, give the UK issuance rules (full
  backing, redemption at par by the next business day, statutory trust, up to 5% excess), exclude algorithmic and
  hybrid stabilization and limited-network tokens, judge NFTs on substance, and keep tokenized fund units as
  specified investments. No circle changes status.
- **Favicon.** Every page now carries Ethereum Institutional's favicon, inlined from `src/icons/`.
- **Architecture: a covered blueprint.** The blueprint is laid out by area and each area sits under a cover, so the
  page opens on the simple flow (Clients, Institutional systems, Identity and access management, Scenarios and
  tokens, a Custody platform of transaction management, approval and signing that calls out to Screening and Key
  management, and the Distributed ledger as a column on the right), with optional wallet verification, decentralized
  identity and wallet as a service drawn dashed. The covers pulse until the first one is revealed, so they read as the thing to click. A click lifts a cover in
  place; connection lines appear only when a
  key flow is traced, and a picked component lights up the components it connects to. A panel on the right explains what is revealed or
  picked, so explanations no longer sit under the drawing. Flows reveal the areas they cross, and every flow
  that touches the ledger now passes through the RPC nodes: outbound and settlement transactions are submitted
  through them to the ledger, and deposits, confirmations, chain events, incidents and validator duties are read in
  through them (new connections: signature back to signing, ledger to RPC nodes, RPC nodes to the indexer and the
  validator client, and the incident response back to signing). The new tool or vendor intake flow (F12), whose
  steps all sit in the rails, is removed because the diagram cannot show it, and the authority request (F11) ends at
  investigations; the build now rejects a flow step that is not drawn. The page lays the
  blueprint out from the new `data/architecture/overview.yaml`; `layout.yaml` keeps only the rails.
- **Privacy: designs from the PSE benchmark.** Every protocol in the PSE private transfers benchmark was reviewed
  against the page's scope. Added: Tongo (encrypted ERC-20 balances on Starknet, an Ethereum Layer 2) and Merces
  (TACEO; amounts and counterparties hidden by MPC operators with a proof checked on chain; live with caps on World
  Chain and Monad). Held, written up in `held.yaml`: Scroll Cloak and Payy. Miden is out of scope: a non-EVM chain
  whose state Ethereum mainnet does not verify. A new "Entering and leaving" row in
  each fact sheet links the design's PSE evaluation for shield and unshield gas and waits, which the benchmark keeps
  current; links to the benchmark now use its new home, `github.com/ethereum/private-transfers-benchmarks`.
- `CLAUDE.md` says where the source lives (ei-platform `maps/`; this repository is its mirror) and how a change ships; releases are paused.
- **Architecture page (in progress), with due diligence questions.** A new `kind: architecture` page draws the
  architecture of a digital asset team inside a global bank or similar institution as a blueprint: lanes run from the
  clients at the top (retail, wholesale, staff and administrators, and authorities) to the private keys at the
  bottom, with the main transaction running down a central spine (channels, identity, scenarios, order control,
  allowlisting, screening, approval, multi-signature, custody, signing, MPC, keys), a ledger column for data, nodes
  and validator operations, and two rails (governance, risk and conduct; security, third parties and people) listed
  under the drawing. 115 components and 88 typed connections (instruction, data, control); twelve key flows (F1 to
  F12) trace numbered paths. Statuses are generic (how most institutions are likely to meet the need), and 94
  components carry dated sources for the standard or regulation behind them (MiCA, DORA, the Transfer of Funds
  Regulation, Basel SCO60, NIST, FIPS 140-3, CCSS, FATF, IOSCO, OFAC and others). A confidential tokens component
  links to the Privacy page; post-quantum cryptography links to Quantum and ledger selection to Networks and
  Decentralization. **Due diligence pages:** every `data/architecture/systems/<id>/system.yaml` becomes a page at
  `/architecture/<id>/`: 16 systems and 238 questions (45 marked as able to rule a provider out), each page with ways to
  buy or run it, guidance, a copy button, a CSV download, five or six dated sources and an edit link. Vendor examples
  are two or three named products or none. `architecture/#<id>` opens the blueprint with that component pinned.

- **Decentralization: every lens re-read against the new resilience cells.** The single points of failure dial
  takes the weakest of client count, the largest client's share and node spread on the HHI (eiplatform D52), but only
  the Ethereum mainnet lens had been re-read. Bitcoin (one code base on over 99% of nodes), Solana (Agave-based
  clients on 82.4% of stake), Stellar and Canton (one implementation each) and the generic consortium (one client)
  now read level 1 there, with node spread read where the lens has the figures (Solana and Stellar) and said to be
  unavailable where it does not. Weighted scores: Bitcoin 4.38 to 4.19, Solana 3.48 to 3.29, Stellar 2.81 to 2.71,
  Canton 2.00 to 1.90, the generic consortium 2.33 to 2.24; Ethereum mainnet (4.48) and the single operator (1.00)
  are unchanged. CLAUDE.md now states the resilience cells and that every lens is re-read whenever a cell changes.

- **Decentralization: saved weights follow the defaults.** A reader's slider weights are now stored with the default
  weights they were set against, so a change to the defaults resets them instead of being silently overridden;
  weights saved before this change are ignored once. A "Your weights" tag shows beside the score while custom
  weights apply, and moving every slider back to its default clears what is stored.

- **Privacy map (in progress).** The stub becomes a public Venn map of what each privacy design hides from the
  public, with confidential tokens at the center: **Confidential tokens** (how much), **Anonymity** (who) and
  **Private execution** (what), plus a **Before the block** box underneath for designs that hide only intent (context,
  without facts). It places 26 confidential-token designs that run the EVM or settle on Ethereum mainnet, from Zama,
  Hyperledger Paladin (Noto, Zeto, Pente), Railgun, 0xbow Privacy Pools and ZKsync Prividium to Aztec and COTI,
  cross-checked against the PSE private transfers benchmark; designs only on a public testnet (Bermuda Bay,
  Nightfall, Horizen Vela) are hollow pills. A **Focus on** sidebar replaces lenses: 18 filters (permissioning and
  compliance, including who else can see it, with a notary route that leaves an on-chain notice; technology; running
  it; tokens; track record) and 16 more facts in each design's fact sheet, all dated and sourced. **The
  institutional wish list** button applies what institutions ask for, filters only by its must-haves (permissioned
  privacy and compliance checks) and ranks the rest by choices met; no design meets it all yet. Sections under the
  map open with what institutions are asking for; the roadmap section covers the drafts that let privacy
  protocols spend without a relayer (EIP-8141, EIP-8250, EIP-8272, EIP-8369) and the Hegotá privacy testnet that runs them. Canton, Anonymous Zether, ERC-7945, TEN Protocol and Intmax are
  held for future review in `data/privacy/held.yaml`. Engine: the Venn map template honors `layout.yaml` `canvas`
  (it was fixed at 1600 by 1300), gains a sections slot, `pill_scale`, hollow testnet pills, a heavier line per
  circle (`sw`), and the facets sidebar (`facets`, `facet_groups`, `facet_presets` with `require`, `facts`,
  `match: all`, `neutral`, `filter: false`). Home tile tagline updated.

- **Decentralization: three dials re-yardsticked again (owner, 26 October 2026).** Developer base: level 5 is
  thousands of developers with no single employer or funder paying most core maintainers; the number of
  implementations is scored only on the resilience dial, so it is no longer counted twice. Open entry: level 5 is
  no approval and no mandatory requirement beyond a modest fixed one, so proof of work at any scale qualifies.
  Property rights: level 5 is no freeze function and no balance changed outside the rules in the last ten years,
  with older interventions disclosed for ever. Bitcoin moves to 5 on all three (4.14 to 4.38); Ethereum mainnet
  moves to 5 on property rights (the DAO fork passed ten years in July 2026; EIP-999 was declined in 2018), 4.57
  to 4.67. The rules dial is unchanged: Bitcoin and Ethereum mainnet both read 4, because miners or the maintainers
  of the dominant client can still block a change. Solana, Stellar, Canton and the generic designs do not move.

- **Decentralization: one method at two depths (eiplatform D52).** The dials now derive from the registered
  scorecard, and `scripts/sync-scorecard.sh` in the platform repository checks they agree. Single points of failure
  takes the weakest of client count, the largest client's share (a quarter, a third, a half, two thirds) and node
  spread on the HHI across providers, countries and legal jurisdictions (the EU as one), which moves Ethereum mainnet
  from 4 to 2 there: nodes by jurisdiction are highly concentrated, not unconcentrated as the note said. Who can stop
  it states its basis (attributed stake, a staking protocol counted by its independent operators) and shows the
  other bases. Open entry has a USD 100,000 line at a stated price and date, and the ETH price is now sourced. The
  Ethereum mainnet lens gains a `measures:` block, the figures the registered scorecard is generated from.
  Ethereum mainnet's weighted score moves from 4.67 to 4.48 (the single points of failure dial, 4 to 2).
- **Decentralization: four named ledgers to compare.** The "Compare a design" menu now reads Ethereum mainnet, then
  Bitcoin, Canton, Solana and Stellar in alphabetical order, then the two generic architectures. Each new lens
  (`data/decentralization/lenses/{bitcoin,canton,solana,stellar}.yaml`) carries a level, a hard-number reading and a
  dated, sourced note for all eleven properties, measured the same way as Ethereum mainnet (HHI on consensus weight,
  cost to the safety threshold and whether it is slashable, client share, years since genesis with every halt
  disclosed), checked 26 October 2026. Solana is read under Alpenglow (live on mainnet-beta since 21 October 2026),
  Canton as the Global Synchronizer's 13 Super Validator nodes, Stellar as its ten Tier 1 organizations, Bitcoin by
  mining-pool share. Lens help, footnote, README and CLAUDE.md updated.
- **Decentralization: two cell definitions refined (owner, 26 October 2026).** Cost of control: level 4 now also
  covers more than USD 10 billion of chain-specific proof-of-work hardware, which the attacker loses by the market
  rather than by the protocol (Budish); stake that is neither slashed nor chain-specific stays capped at 3. Neutral
  issuance: the founding share counts holdings an identifiable party can sell or vote; unattributed coins dormant for
  more than ten years are disclosed, not counted. Bitcoin moves from 4.00 to 4.14 at the default weights (cost 3 to 4,
  issuance 4 to 5); no other lens changes.
- **Decentralization: the stop dial no longer trusts the HHI alone (owner, 26 October 2026).** The index is
  count-insensitive, so a closed club of equal members scored as unconcentrated. Now the HHI bands apply only to an
  open consensus set; a set that admits its own members reads at most level 3; three or four parties able to halt
  settlement reads level 2 whatever the HHI; a party is whoever can switch validators off or sign for them (a
  staking pool counts by its node operators). Canton (three parties can halt) and Stellar (four of ten) move from
  4 to 2 on that dial; Ethereum mainnet, Bitcoin and Solana are open sets and do not move.
- **Decentralization: a vote that has never gone against the implementer is a ratification (owner, 26 October
  2026).** The rules dial's "a closed body votes" cell now requires the body to have amended, delayed or rejected
  something the implementer proposed, or more than one party writing proposals and code; otherwise "a vendor
  decides, operators follow". Canton (Digital Asset writes the code and the constitutional CIPs; never overruled in
  about 130 proposals) and Stellar (SDF writes stellar-core and the CAPs; never overruled in 29 protocols) move from
  3 to 2 on that dial.
- **Decentralization: the developer dial is absolute, not a race (owner, 26 October 2026).** "The largest open
  base" is replaced by thousands of monthly active developers with several independent production implementations
  and no single funder paying most core maintainers; level 3 is hundreds to about a thousand developers, or one
  organization writing most of the core, or one code base gated by a handful of maintainers. Bitcoin reads 4 on that dial
  (thousands active on the broad measure, one production implementation, five maintainers); Ethereum mainnet keeps
  5 on the absolute test with eleven client teams.
- **Networks: Ethereum blue.** `eth: true` pills are Ethereum blue `#627eea` instead of ink, the ETH mark disc is
  Ethereum gray `#3c3c3d`, and the legend shows the mark on a blue pill (`pill:` on the legend's `mark` item). The
  middle permissionless band is labeled "Dynamically Available", the paper's term, instead of "Dynamically
  Permissionless" (paths updated). The Solana badge now describes Alpenglow: finality at 80% of stake in one round or
  60% in two, a halt when more than 40% is offline (or 20% beside 20% adversarial), replacing the two-thirds rule of
  Tower BFT; the quasi-permissionless band note says the same.

- **Quantum: overview and four sub-pages.** The stub becomes a short overview (the risk reaches everything on the
  internet; Ethereum is among the first large systems with a dated plan) with cards to four sub-pages: the two
  algorithms, where it bites a ledger, the Ethereum roadmap, and where your digital asset team fits (inventory,
  exposure clocks, procurement and vendor management, crypto-agility, the NCSC, EU and NIST timelines). Sub-pages are
  a few paragraphs each with links to the primary material; sources are collapsed. Engine: nested static pages in
  cards and navigation, `more` links on stub sections, two more pictograms.
- **Quantum page stub** (`/quantum/`) with drafted sections (Shor and Grover, where they bite a ledger, the Ethereum
  roadmap now and next, what it means for an institution), sourced to ethereum.org, NIST and the EIPs. **Landing
  page**: every tile gets a pictogram and a one-line tagline, and the link reads “Open”. Static stubs may now carry
  `sections:`.
- **Scenarios: first scenario and a filterable index.** `/scenarios/` lists ten market activities with role and
  what-moves filters (not ranked); `/scenarios/dvp-deposit-token-tmmf/` is the first written scenario: delivery versus
  payment between a bank deposit token and a tokenized money market fund, with the actors, an eight-step swimlane
  diagram (off-ledger, on-ledger and one atomic transaction), the taxonomy tokens involved (deposit token, fund,
  stablecoin and wholesale CBDC as alternative cash legs), the EVM standards (ERC-20, ERC-3643, ERC-7540, ERC-2612,
  EIP-3009, EIP-712, ERC-4337, ERC-7573) with status and role, why a shared ledger, variants and open questions.
  The index places each scenario on a small Venn (cash, asset, credit) as a linked pill and groups the tiles below
  by what moves, each with a pictogram; the DvP scenario gains a permissioned-pool variant (Uniswap v4 hooks) and
  says the standards are to consider, not a prescription. Engine: `kind: index` and `kind: scenario` page types
  (`src/scenario.html`), a pictogram family, nested page paths.
- **New page: Decentralization** (`/decentralization/`, data in `data/decentralization/`). Eleven gauges, one per
  property of a ledger (operating history, developer base, who can stop it, security you can price, who can change the
  rules, property rights at the base layer, verifiable by anyone, open entry and exit, no single point of technical
  failure, neutral issuance, neutral inclusion), each on a scale of 1 (one party) to 5 (open network) with the property named beneath and
  every level defined and sourced (US Merger Guidelines HHI lines, ethereum.org client thresholds, Budish,
  securities-law disclosure levels). Three lenses set the dials: a ledger with one operator, a consortium ledger (both
  generic) and Ethereum mainnet, the default, with readings checked on 25 October 2026. Below the dials: “What an open
  ledger attracts” (holders, tokenized assets, tokenized currency, developers) and the legitimate concerns about Ethereum
  mainnet folded into the notes of the dials they belong to, with the work addressing each.
- **Navigation.** Labels shortened to Taxonomy and Networks; Decentralization listed after Networks, before the
  work-in-progress pages, in the navigation and on the landing page.
- **Engine: gauges pages, and lenses and sections on radial pages.** `kind: gauges` renders a dial per theme from the
  radial data files (`src/gauges.html`), with `default_lens`, `scale` and `stats` in `site.yaml`; `lenses/*.yaml` on a
  radial page light one cell per theme and carry notes; `sections:` render below the panel; themes may carry a short
  `hub` name. On the Web3 map, clicking a generation's name now enlarges that ring and shrinks the others to thin
  slices with each cell's name set along the arc.
- **Tokenized money market funds, from the Taurus design paper (September 2026).** The taxonomy’s Funds definition
  now explains how a tokenized MMF delivers income (more units at par for constant-price funds, a rising struck price
  for variable-price ones) and why it stays a fund share; the Tokenized Real-World Assets definition names the three
  register models (ledger as statutory register, part of the official record, secondary record). On the networks map
  Spiko joins Ethereum mainnet, Base, Arbitrum One and Polygon PoS (its prospectus keeps the share register on those
  ledgers), Circle’s entries add USYC (Ethereum mainnet, BNB Chain), and the Layer 2 and side-chain lenses cite the
  paper’s per-network cost figures and transfer-agent burn-and-mint.
- **Scenarios page stub** (`/scenarios/`): market activities (payments, DvP, repo and reverse repo, treasury
  management, collateral) as a future map, marked in progress.
- **Repository layout.** The taxonomy's data moved from `data/` to `data/taxonomy/`, matching the other maps; each
  map folder now carries its own editing guide (`README.md`) and the root README is a short overview.
- **New page: Web3** (`/web3/`, data in `data/web3/`). A radial map: three concentric rings (Web 1.0 read, Web 2.0
  read and write, Web3 read, write and own) cut into six theme wedges (use case, implementation, technology,
  language, identity, content creation), each cell a sourced example (Webpage, Yahoo! Directory, Apache, HTML, LDAP,
  platform curated; social media, Twitter, jQuery, JavaScript, federated SSO, user curated; digital assets, Circle
  USDC, the EVM, Solidity, decentralized identity, ownership retained). Clicking a theme in the hub follows it across the
  rings, clicking a generation highlights its ring, and a “Why Web3 instead of Web 3.0?” note explains the name.
  House rule: write Web3, not Web 3.0.
- **Engine: radial pages** (`kind: radial` in `site.yaml`, rendered by `src/radial.html` from `rings.yaml`,
  `themes.yaml` and `layout.yaml`), validated and smoke-tested like the Venn maps.
- **Landing page and site structure.** The site root is now a landing page with a card per map; the taxonomy moved
  from `/` to `/taxonomy/` (the `digital-asset-taxonomy.html` download is unchanged). Decentralization, Privacy and
  Identity pages are stubbed as work in progress, with their planned framing and an “in progress” tag in the shared
  navigation (`data/nav.yaml`).
- **New page: Digital Asset Networks** (`/networks/`, data in `data/networks/`). A Venn diagram of network types
  (Private, Consortium with Sovereign inside, Public) crossed by a consensus overlay: Permissioned, and Permissionless
  with the three nested degrees of Lewis-Pye and Roughgarden (“Permissionless Consensus”, arXiv 2304.14701): fully
  permissionless, dynamically available, quasi-permissionless. Named network badges (names, not tickers) for the ten
  largest native cryptocurrencies on 25 October 2026 plus illustrative networks in every region; ink badges mark
  the Ethereum ecosystem. Besu private chains, Swift’s shared ledger, Partior and Project Agorá are circles that
  expand on click to show their participating institutions; the public networks (Ethereum mainnet, Base, Arbitrum
  One, OP Mainnet, Polygon PoS, Solana, Stellar, Avalanche, XRP Ledger, Hedera, BNB Chain, Canton) expand to show
  the regulated institutions with live deployments on them. Every participant carries its own source and lists are
  alphabetical. The consensus and network regions can be hidden with a − control; the rest stretches across the width at the
  same text size, and a collapsed consensus square becomes a slim band above the map. Three architecture lenses (Layer 1, Side-chain, Layer 2 rollup) highlight badges. House
  views stated on the page: the permissionless rule (no review by existing participants), Canton as mostly a
  consortium network with a small public component and no shared ledger, and why institutions pick Besu. Rollups
  that settle on Ethereum mainnet carry an ETH mark.
- Engine: one template now renders any number of pages. `site.yaml` gains `slug`, `nav`, `lens_groups`,
  `lens_title`, `badge` (disc or pill), `legend`, `panel_default` and `svg_label`; lenses may carry `scope: networks`
  with a `networks:` map; badges may carry `eth`, `mark`, `small`, `kind` and `sources`; circles may carry `sources`,
  `expand` (with `collapsed:` geometry) and `pill`. The taxonomy’s drawn captions and the “look-alike”
  connector moved from the template into `layout.yaml` `annotations:`. `npm run check` tests both pages.

- **Structural:** the “Licensed Stablecoins & Payment Tokens” circle is split into two lens-only circles,
  **Licensed or Recognized Stablecoins** and **Licensed or Recognized Payment Tokens**, which are hidden on the default map and appear only under
  lenses whose regime defines them. A license is jurisdictional, and “payment token” means a licensed fiat-backed
  token in some regimes (UAE CBUAE, the Swiss draft) but a broad crypto class in others (FINMA 2018, Singapore DPT).
- “Licensed or Recognized”: licensed means the regime gave the issuer a license (not inherited from another regime);
  recognized means its regulator made a token-specific decision (accepted, verified, registered, no-objection).
  Tolerance during a transition or a classification does not count.
- These circles appear only where the regime is enacted. Licensed or Recognized Stablecoins no longer appears under
  lenses with no licensing regime (FATF, FSB, IOSCO, India, China) or only a proposed one (Korea, Singapore); the
  proposals are described in the Stablecoins note. The Singapore intro no longer implies the “MAS-regulated stablecoin”
  label is in use.
- Switzerland lens: “Payment tokens” is one continuous outline around Bitcoin, Ether, other Layer-1s, community coins,
  USDT and USDC, with notes that stablecoins are classified case by case and hold no Swiss license. The draft
  stable-value payment token regime is described in the Stablecoins note (not yet law, so no licensed circle).
  Unlicensed and algorithmic stablecoins and staking/wrapped tokens are now “depends” (case by case), not payment tokens.
- Lens notes can be keyed by token ticker as well as circle id.
- Stablecoin area review:
  - IMF lens: Unlicensed / higher risk is no longer e-money; it is “depends” (fiat-reserve designs are e-money in
    form, crypto-collateralized and synthetic ones are not addressed by the 2019 paper). USDC and USDT join the e-money
    group as “fiat tokens”, which the paper names as e-money. Algorithmic stays under Cryptocurrency (“managed coins”).
  - GENIUS lens: the ban on offering non-permitted stablecoins to US persons applies from July 2028, not on enactment.
  - DIFC lens: reflects the 12 January 2026 rules (fiat tokens still verified by the DFSA; other tokens self-assessed).
  - Japan, ADGM, DIFC: token notes clarify that USDC and USDT are accepted or recognized for use, not licensed issuers.
  - Sources added to the IMF, GENIUS, DIFC and Hong Kong SFC lenses.
- VARA lens: the intro no longer claims Dubai’s law excludes securities and fiat (it has no such carve-out); the line is
  drawn by the asset in the token, with security tokens under the federal CMA. The derivatives note cites VARA’s
  Exchange Services Rulebook v2.1 (virtual-asset derivatives, from 31 March 2026); CBDC and deposit notes now say they
  fall to the CBUAE. VARA and CBUAE notes use the CMA, which replaced the SCA on 1 January 2026.
- China lens: native cryptocurrencies, stablecoins, tokenized RWAs and all other crypto-assets are shown as banned
  (red). The approval route for RWA tokenization and tolerated non-tradeable digital collectibles are in the notes;
  the amber “banned unless approved” group is removed.
- Lens groups can include token badges and `bridges` corridors so a group’s outline stays continuous.
- New lens: **SV · El Salvador (CNAD)**: LEAD “digital asset”, the Bitcoin Law after the 2025 amendment, and CNAD’s
  eligible stablecoin list (USDT, USDC and others).
- New lens: **AE · UAE (CBUAE)**: the Payment Token Services Regulation, separate from the Dubai VARA lens.
- USDC and USDT sit side by side at the center of Regulated Non-Bank and never move. Under lenses that license them,
  Licensed or Recognized Stablecoins stretches to take the badge in (USDC: MiCA, Japan, ADGM, DIFC, El Salvador; USDT:
  ADGM, El Salvador). Under GENIUS both stay outside: USDC’s issuer holds state licenses but is not yet permitted under
  the Act, and USDT is tolerated during the transition, not recognized.
- Definitions: “digital” means represented on distributed ledger technology (DLT); Digital Money is any sovereign
  currency in tokenized form or native cryptocurrency used as money, represented on DLT. Assets that can meet a broad
  definition of money, such as tokenized money market funds or community coins, are categorized separately because
  they are an investment in, or a claim on, something other than money itself.
- Other Crypto-Assets: the definition explains the name (value from use, access, community or protocol rights rather
  than a claim on money or an off-chain asset; aligned with MiCA’s “other crypto-assets”) and that it is descriptive,
  not a legal classification.
- GENIUS Act lens notes that the Act takes effect on 18 January 2027; VARA lens points AED tokens to the CBUAE lens.
- Sources added to the El Salvador, CBUAE, Switzerland, VARA and GENIUS lenses.
- The page links to the GitHub repository and invites issues (to request changes) and pull requests.
- README: the link to the live page is now at the top.
- Fixed: “Clear lens” was shown even when no lens was selected.
- Style: removed em-dashes from all definitions, lens notes, menu labels and page text.
- Financial Instruments definition: the UAE securities regulator is now named as the CMA (formerly the SCA).
- Fixed: lens colors that were hard to tell apart (e.g. HKMA tokenized deposits vs licensed stablecoins; IMF b-money,
  e-money and cryptocurrency). Grouped lenses now use one neutral palette with consistent meanings and an ink lens
  color; the build rejects colors closer than ΔE00 20 within a lens and red/amber/green hues outside their meaning.
  The pinned-token outline is no longer amber.

## [0.1.0] - 2026-10-24

First versioned draft, migrated from the hand-maintained page. Pending legal and counsel review.

- The page carries an “Under development” notice: not yet reviewed by legal counsel, subject to change, not legal advice.
- Published to GitHub Pages on every merge to `main`.
- 46 circles across Digital Money, Tokenized Real-World Assets and Other Crypto-Assets, with EI house views on deposit tokens vs stablecoins and FMI tokens.
- 20 regulatory lenses: 6 global standard setters (FATF, FSB, Basel, BIS/CPMI, IMF, IOSCO) and 14 jurisdictions (AE ×3, CH, CN, EU, HK ×2, IN, JP, KR, SG, UK, US).
- Top-10 token badges as of mid-October 2026.
- Click-to-pin definitions; single-select lens dropdowns sorted alphabetically.
- Licensed under CC BY-NC-ND 4.0, © Ethereum Institutional; contributions licensed to Ethereum Institutional.
