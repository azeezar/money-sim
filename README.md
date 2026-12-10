# IFD

A gamified saving and investing education app, with a virtual portfolio and a trading simulator. Everything is **virtual money**: nothing connects to a bank, broker or real funds. It is education, not financial advice.

Works as a phone-sized app and a desktop web app from one codebase (responsive React). Progress is saved in the browser (`localStorage`).

## Run it

There are two builds from one codebase:

| | Regular user | Administrator |
| --- | --- | --- |
| Dev server | `npm run dev` (http://localhost:5173) | `npm run dev:admin` (http://localhost:5175) |
| Production build | `npm run build` → `dist/` | `npm run build:admin` → `dist-admin/` |
| Single HTML file | `npm run build:single` → `dist-single/` | `npm run build:single:admin` → `dist-single-admin/` |

The **admin build** opens every tier, lesson and the trading simulator, and adds an **Admin** tab that edits XP, stars, hearts, streak, goals, budget, simulator cash, badges and lesson progress, plus a raw JSON editor for the whole saved state. It saves under its own storage key, so it never touches a regular user's progress. Do not deploy the admin build publicly.

```bash
npm install
npm test             # unit tests
npm run build:all    # both production builds
```

## What is in it

- **Welcome screen** on first use only (until a profile is set up), and again from Profile › Welcome screen: **Start** sets up a new profile (asks first if one is already saved on this device), **Log in** continues the profile saved on this device. There are no passwords or cloud accounts yet; progress lives on the device.
- **Starting quiz**: four questions (goal, timeline, knowledge, reaction to a 20% drop), then virtual starting amount, income, monthly saving and a savings goal. The "how much do you know" answer gives a head start on tiers.
- **Mascots**: six to choose from (Penny, Rusty, Lily, Bamboo, Pip, Bolt). Pick at onboarding, change any time in Rewards.
- **Learn, a 32-lesson curriculum** in four tiers of four units (two lessons each, 7–10 minutes): Novice — Financial Foundations (income and leaks, 50/30/20, APY, emergency funds, APR, avalanche vs. snowball, inflation, first investing steps); Intermediate — Core Investor (shares, bonds, index funds, fees, allocation, tax wrappers, credit cards, rebalancing); Advanced — Market Analyst (statements, free cash flow, multiples, DCF, central banks, yield curves, biases, crashes); Investor — Sophisticated Strategist (options, theta, cap rates, property leverage, private markets, correlation, tax-loss harvesting, decumulation). Tiers unlock by XP. **My plan** is separate, always open, and written from the user's own goal, budget and quiz answers.
- **Mascot**: pick one of six mascots, each with a personality (cat smooth, fox sly and bouncy, frog squishy, panda lazy and rolling, penguin waddly, robot glitchy). Each has 3 idles it rotates at random, 4 tricks, a tap reaction and six moods (happy, sad, thinking, surprised, celebrating, sleepy) that change its eyes, mouth and arms as well as its body. It dozes after 60 seconds untouched and celebrates at streak milestones, a reached saving goal, unlocks, purchases and new outfits (`src/lib/cheer.ts`). The Mascot tab lists every move under **Moves**. Animations use transforms and opacity only, pause while the app is in the background, and stop with reduced motion.
- **Wardrobe** (`src/components/wardrobe.tsx`): one tab per slot (Colour, Background, Hat, Face, Eyewear, Neckwear, Held item), at least 8 items each, in one grid of same-size cards with a rarity (Common, Rare, Epic, worked out from how hard an item is to get) and an unlock label. Items unlock with lifetime XP, a badge, or stars. Tap an unlocked item to wear it; tap any item then **Preview on my mascot**; **Random** picks a look from unlocked items. Save up to 3 outfits.
- **Wardrobe perks** (`src/lib/perks.ts`), only while the item is worn, the same for every age: Sparkle cheeks +20 XP the first time; Snowflake scarf one free streak freeze the first time (waits while you already hold 2); Snowy hill lets a freeze cover two missed days once a month; Trophy +2 ★ for a perfect lesson once a day; Reading glasses cross out one wrong answer in a lesson once a day. One-time and daily uses are recorded so they can't be farmed. Perks never change lesson XP or scores, and never touch the knowledge check or research data: the extra hint is not offered while research mode is logging answers.
- **My plan, up front**: My plan comes first on Learn and in the tier strip. The plan card shows the goal, progress, the expected date at the current monthly saving, one **next step** button (a My plan lesson, a mistake review, or My budget), an "If I save £X more a month" slider with the new date, and a fold-out of what the monthly saving could become over 5, 10 and 20 years at 1%, 4% and 7% a year (marked "not a prediction", with the assumptions). Once Portfolio is open it offers to set up auto-invest with that amount (`src/lib/goal.ts`, `src/components/PlanCard.tsx`).
- **Customise tabs** (Profile): show, hide and reorder tabs with switches and ↑/↓ buttons, or **Reset to default**. Learn, Mascot and Profile can move but never hide. The same order drives the phone tab bar and desktop sidebar. New accounts get Portfolio and Trade explained in the tour and then hidden, with a note on where to turn them on; when XP unlocks one, the pop-up offers **Add to my tabs**. Showing a tab never skips its XP lock, hidden tabs still open from links, under-18s never see Trade, and older saves keep every tab (`src/lib/tabs.ts`).
- **My budget**: savings goal plus a **budget planner**. Log spends by category, close the month, and the saving joins the pot. Hitting the monthly savings goal pays XP. Add or remove your own categories, mark a spend as repeating so it is logged again each month, and read the **Insights** card: needs, wants and savings against the 50/30/20 guide, months of essentials the pot covers, and saved-per-month bars. **Can I afford it?** takes a price and a category and shows what is left this month, how many weeks it would delay the goal (at the weekly saving rate), and whether it is a need or a want, without judging. **Life events** (`src/lib/life.ts`, on by default, switch off on the card or Profile): every 7–13 days a virtual surprise (phone repair, boiler, taxi, rent rise, extra shift, money paid back) waits for a choice: pay from the emergency fund, the pot or this month's spending; save a windfall or spend it; or absorb a rent rise by trimming a want or saving less. Each choice shows its effect on the pot and the virtual emergency fund.
- **Daily habit** (top of Learn): the week's active days, the streak, **streak freezes** bought with stars (one missed day is forgiven), and **Review your mistakes**: a question answered wrong comes back 1 day later, then 3 days, then 7 days after each right answer, and is retired after three right reviews in a row. A wrong review starts it again from tomorrow, and only the first answer in a review counts (`src/lib/review.ts`).
- **Glossary**: every key term from the lessons, A to Z with search, built from the lesson data (`src/components/Glossary.tsx`).
- **Crash screen**: `src/components/Crash.tsx` catches any render error and offers a reload and a backup code instead of a blank screen.
- **Interactive mechanics**: each curriculum lesson has a hands-on activity between the teaching and the questions (e.g. Swipe-Sorter, Pie Slider, Dual-Race Simulator). All 32 are built.
- **Minigames**: every lesson has its own arcade game, listed by tier and unit and opened by XP like the lessons (all 32 built; the Advanced and Investor games share three shapes in `games/arcade/kit.ts`: catch, pick-a-lane and keep-in-the-zone). **Scam Spotter** (Everyday skills, open to all): swipe left for scam or right for safe on invented texts, emails, calls and adverts (parcel fee, fake bank "safe account" call, guaranteed returns, crypto tips and more; no real brands), then see the warning signs; under-18s get gentler wording (`src/data/scams.ts`, `src/games/ScamSpotter.tsx`). Each tier also has Term Match and Quick Quiz built from its lessons, and Intermediate keeps Risk Lab. Arcade games and Risk Lab level up with XP from the wallet (12% faster per level).
- **Two looks**: Playful (bright, rounded, the default for under-18s) and Classic (cream and navy, serif headings, flat controls, the default for adults). Switch on Profile › Appearance. Classic is a block of overrides at the end of `styles.css` under `[data-look='classic']`.
- **Mascots react**: in lessons the mascot thinks beside each question, cheers at a right answer and is sad, hands to cheeks, at a wrong one.
- **Daily money minute** (Learn): one quick question a day (`src/data/minute.ts`). Any answer counts as the day's activity, so a busy day doesn't break the streak. No XP, so it can't be farmed.
- **Weekly recap** (Learn): this week's lessons, XP, streak and budget result, with a tip from the mascot (`src/lib/daily.ts`). **Share as an image** draws a PNG with counts only: no name, goal or amounts.
- **Smart next step**: the button on My plan picks due mistake reviews first, then My plan lessons, a budget that isn't set up, the next lesson, then budget upkeep (`nextStep` in `src/lib/goal.ts`).
- **Offline**: there are no network calls. The iPhone app and the single-file build carry everything; the website adds a small network-first service worker (`public/sw.js`, production http/https only) so it also opens with no connection. A quiet "Saved on this device" note shows after changes, at most every 20 seconds.
- **Accessibility** (Profile): Normal, Large or Larger text; calm mode turns off all mascot motion and moving scenes (as does the system's reduce-motion setting); 44 px tap targets on touch screens; labels on unlabelled trading fields. A test keeps body and muted text at 4.5:1 contrast or more in every theme and look.
- **Backup reminder**: after a week of use, Learn suggests copying the backup code, since there are no accounts. It goes once copied or dismissed.
- **Tour**: a short mascot cutscene per tab (My plan first, with a line from your own goal and budget), with Back, Skip and Replay. Replay it from Profile. Reduced motion shows each scene's final pose (`src/components/Cutscene.tsx`).
- **Date of birth**: asked at sign-up (and once for older saves); the app works out the age from it. Under 18: no Trade tab, arcade games open only once their lesson is finished and run at a gentler pace, and the review games have no timers and use only finished lessons. Change it in the admin build to preview either mode.
- **Lessons** open with a "Learn first" page (every teaching card plus a key-terms list) before the questions.
- **Unlock alerts**: crossing an XP threshold shows a toast straight away (even mid-lesson), then a pop-up saying the next tier is unlocked, plus the Portfolio and Trade once each, and what opens next.
- **Portfolio** (opens at Intermediate): a Trading 212-style account. The user picks a starting balance from £1 to £10,000 with a slider (£10 steps, default £10,000), and returns are measured from it. Value and return, allocation donut, holdings, an Explore list, instrument pages and a buy/sell sheet with an amount slider up to the cash or holding available.
  - **Monthly auto-invest** (`src/lib/autoinvest.ts`): £1 to £5,000 a month of new virtual money, split by whole percentages across up to 5 funds or shares. The first payment goes in when the plan is saved, then on the same day each month (the 28th at most). A chart shows money paid in against value; returns are measured against everything paid in.
  - **Fast-forward** +1 month, +6 months or +1 year on the Portfolio's own clock; the plan pays in on the way. **Back to today** restores the portfolio and plan exactly as they were before the first jump.
- **Trade** (opens at the Investor tier, 18+ only): a TradingView-style simulator with two separate accounts:
  - **24-hour market**: everything moves all day, every day.
  - **UK market hours**: shares and funds trade 08:00–16:30 London time, Monday to Friday (bank holidays not modelled). Prices freeze when closed and gap at the open; market orders are refused while closed, limit/stop orders wait. Crypto and gold stay 24/7.
  - Starting balance slider: £10 to £100,000 in £10 steps (admin build: up to £1,000,000,000, with a number box).
  - **News** (button beside the market switch): random daily stories per company and coin (about 30% chance each, and never fewer than 2 a day in total); each story moves the price the next day (from the next open for shares). News effects start on 1 Oct 2026, so older prices are unchanged.
  - **Leverage** on buys: none, 2× or 5× on shares, funds and gold, and none on crypto, with a short risk warning. The admin build also offers 25× and 50× for testing; positions and orders opened at those levels before the limits keep working. Only the margin (value ÷ leverage) comes out of cash; the 0.1% commission is on the full value. A leveraged position is closed automatically (liquidated) when the price falls by 1 ÷ leverage, and losses never exceed the margin. One leverage level per position.
  - **Replay** the last day, week or month at 1 min/s to 4 hr/s with a practice account that is not saved.
  - **Fast-forward** a day, week or month: moves that account's clock ahead, fills orders on the way and shows the result.
  - **Back to today** (shown while replaying or fast-forwarded): returns to the present at once. After a fast-forward it restores the account exactly as it was before the first jump, wiping every fill and trade since (asks twice).
  - 25 companies across 25 industries, 4 cryptos (BTCX, ETHX, SOLX, DOGX), funds, gold, plus the **VRMNY** easter egg whose prices and headlines are set by hand in `src/data/vermany.ts`.
  - Charts: 7 timeframes, 6 chart types, 11 indicators, horizontal lines, market/limit/stop orders with stop loss and take profit, positions, history, account stats, a position size calculator and a Resources glossary.
- **Profile**: virtual net worth, budget goals, learning progress per tier, reading progress, badges, buddy, theme and data reset.
- **Knowledge check** (`src/data/knowledge.ts`, `src/lib/knowledge.ts`): 10 short, plainly worded multiple-choice questions (one idea each, about 15 words at most, 4 short options plus **Not sure**, which is stored as `-1` and counts as wrong but is never shown as a failure), then a 1–5 confidence rating. It comes on one of two **paths**, picked from the sign-up answer to "How much do you know about investing?": **Starter** ("new": saving, interest, inflation, needs and wants, emergency fund, scams, in gentle words) or **Confident** ("some" or "good": compound interest, real returns, diversification, ISAs, fees, risk and return). Each path has a matched form A and form B, where question n tests the same idea on both. Taken after sign-up (existing saves: once, on the next visit) and again after 5 more completed lessons, always on the **same path** as the first sitting and the other form. Each result saves its path and form, and research mode logs both. No right or wrong answers are shown; after the second sitting the two scores, confidence and per-topic results are compared (also on Profile). A Starter score of 9+ or a Confident score of 3 or less offers to switch the **lesson** path (where Learn and the next-step button start you: Novice for Starter, Intermediate for Confident; switching to Confident gives the "some" sign-up head start of 60 XP). The check's path never changes.
  - **Why the two paths can't be compared with each other:** they ask different questions at different difficulty on partly different topics, so 7/10 on Starter and 7/10 on Confident do not mean the same level of knowledge. Only a person's own before and after scores on one path are comparable (matched forms A and B). For analysis, group results by path and compare within each group; the sign-up answer that decides the path is itself a variable, so the groups are not random. Results saved before paths existed have no `path` (`"original"` in research exports): they used the original wording, which is closest to Confident, so a second check for those saves runs on Confident.
- **Research mode** (`src/lib/research.ts`, Profile): off by default, opt-in through a consent screen, adults only. Joining creates a random participant ID (e.g. `P-3F9A1C07`) and logs, with time stamps: knowledge-check answers and scores, lesson answers (multiple choice and true/false; My plan questions are logged by position only, as they contain the user's own numbers), closed budget months, every trade fill in the portfolio and both trading accounts, Scam Spotter answers and life event choices. No name, date of birth, goal name or notes are ever logged, and under-18s are never logged. **Export my data** gives JSON or CSV (one row per event). **Withdraw** stops logging and deletes the ID and log. Nothing is uploaded: the participant shares the file.
- **Leaderboard demo** (`src/lib/leaderboard.ts`, Profile): you against eight made-up players, each tagged **Sample**. Points are 10 per completed lesson plus a 0–100 spread score for the Portfolio (100 × (1 − 1 ÷ effective number of holdings), where a whole-market fund counts as 10 holdings, the bond fund 5 and a sector fund 3). Profit never counts. No server.
- **Reading list**: 16 suggested books on the Learn tab, with a "read" tick.
- **Light and dark**: white light theme by default; dark mode from the moon button or Profile.

## The XP economy

| Thing | Earned from | Used for |
| --- | --- | --- |
| **XP (lifetime)** | Lessons, daily quests, budget months | Unlocks learning tiers. Never goes down. |
| **XP wallet** | Every XP earned also lands here | Moved into minigames to level them up |
| **Stars** | Minigame plays, quests | Refill hearts in lessons, streak freezes, star-only wardrobe items |

Tier unlocks: Novice 0, Intermediate 60, Advanced 180, Investor 330 XP (the Investor tier also opens the trading simulator). Minigame level costs: 20, 40, 60, 80, 100 XP (300 for max). Budget month: 5 XP for closing, 40 more for hitting the goal, 20 more for saving 20% over it.

All the numbers live in `src/lib/config.ts`.

## Layout

```
src/
  lib/       config (economy numbers), progress rules, budget maths, formatting   (pure, tested)
  state/     types, store (localStorage), actions, quest + badge settling
  data/      curriculum (32 lessons), lessons (helpers + My plan), badges, quests, quiz and profiles
  mechs/     interactive lesson mechanics and their maths (sims.ts)
  games/     arcade/ (shared canvas engine, game shapes in kit.ts, one file of games per tier), Term Match, Quick Quiz, Risk Lab
  lib/       ...plus market (simulated prices), trading (order rules), indicators, mode (admin flag)
  screens/   Onboarding, Learn, Lesson, Pot (budget planner), Portfolio, Trade, Games, Profile, Admin
  components/ Mascot, XpBar, Quests, Toasts, Habit, Glossary, Research, AutoInvest, Leaderboard, PlanCard, CustomiseTabs, LifeEvents
  screens/KnowledgeCheck.tsx  the before-and-after knowledge check
```

## Adding lessons

Curriculum lessons live in `src/data/curriculum.ts` (`cur(number, title, minutes, mechanic, arcade, steps)` inside a `unit(...)`); register a built mechanic in `src/mechs/index.ts` and an arcade game in `src/games/arcade/index.ts` under the same id. My plan lessons are in `src/data/lessons.ts`. A lesson is a list of steps: `card`, `mc` (first option is the correct one, the UI shuffles), `tf`, `match`. The "My plan" lessons are functions that receive the user's numbers (`PlanCtx`). `lessons.test.ts` checks every lesson renders sensibly across a range of user states.

## Known limits of phase 1

- **Research prototype.** The knowledge-check questions, the consent wording and the spread score are drafts: have them checked (and the study approved by your ethics process) before collecting real data. Research data stays on the device until the participant exports it.

- **Content is a draft.** Have the lessons reviewed by someone qualified, and check the UK-specific parts (ISAs, pensions, FCA) before launch. Other countries need their own versions.
- **Risk Lab odds are invented** for teaching, not market data.
- **Market prices are simulated.** Every price is a deterministic function of symbol and time (layered noise), so it moves live without a server and orders can be checked for time the app was closed. Companies and tickers are invented. The trading simulator is long-only (no short selling).
- **Check UK figures.** ISA allowance, dividend allowance, Personal Savings Allowance and FSCS details are written as of late 2026 and can change.
- **XP can be farmed with virtual numbers.** The budget planner trusts what the user types. `ONE_REWARD_PER_CALENDAR_MONTH` in `config.ts` limits goal-hit XP to once per real calendar month; turn it on for anything real.
- **No accounts or sync.** Data lives on one device. Backup codes (Profile, and the Welcome screen on a new device) move it by hand. Clearing site data or deleting the app erases it.
- **Real money is out of scope.** Holding or moving real funds, or bank syncing (Plaid, TrueLayer), brings regulation, security and compliance work that should be planned separately.

## Next steps

1. Accounts and a database so progress follows the user across devices.
2. Wrap it as an iOS/Android app (Capacitor) once the web version feels right.
3. A lesson editor and content review workflow.
4. Optional bank syncing for the budget planner.

## iOS app

The `ios/` folder is a Capacitor wrapper around the same web app. It needs Xcode (from the Mac App Store).

```bash
npm run ios        # build the web app, copy it into ios/, open Xcode; press Run to launch a simulator
npm run ios:sync   # rebuild and copy without opening Xcode
```

Run `ios:sync` after every web change. See `PRIVACY.md` and `docs/app-store.md` before submitting to the App Store. The app id is `com.moneysim.app` (in `capacitor.config.ts`). The app is called IFD on screen and on the iPhone home screen. Storage keys (`money-sim-v2`, `money-sim-v2-admin`, `money-sim-theme`, `money-sim-entered`) and the bundle id keep the old name on purpose, so existing saves and the installed app keep working, and backup codes from before the rename (`MS1:`) still restore alongside new `IFD1:` codes. The icon is a placeholder (`docs/icon/ifd-icon.svg`); see `docs/app-store.md` for the size to supply.
