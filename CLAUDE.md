# Ikan Laga V6

Static mobile-first game in Malay. Serve the repository root over HTTP. No build step. Keep the script order in index.html. Three.js r160 is vendored with THREE-LICENSE.txt.

- game.js handles movement, fishing, journal and the Canvas fallback.
- world.js renders the WebGL habitats, bucket, home and 360° inspection.
- life.js and shop.js handle care, breeding, competition and coins.

Preserve existing localStorage keys paya3 and bettaV4 and the 17 fish IDs. Test touch controls in portrait, catch and release, bucket transfer, feeding, reload persistence and the fallback. Run node --check on changed JS. Use a separate branch for changes. The live site has its own deployment step.

## Guidance, collection and resets (v206)
- `nextCare(id)` (wide.js) picks the one thing to do for a fish; `nextStep()` picks it for the whole game (gold `#todo` button on the main menu). Keep both to a few words.
- The collection and shop are grouped by rarity, Common first. In the collection unfound fish are dark, and Epic/Legendary/Mythic show only "?" (`secret`).
- The beauty contest is closed: `SHOW_OPEN=false` in stage.js. `window.allPlaces` (owner test menu) opens it.
- Resetting one account on the server: move `data` to `old`, write a blank save with a new `wipe` value and `rev+1`. A phone already on that account takes it without asking.
- `eyeAt` in grow.js holds eye positions the search cannot find; check new Common fish.

## Breeding odds (v208)
- Limited fish (`limitedFish`) can never breed: `mateProblem`.
- `breedOdds(a,b)` feeds both the menu and `makeBaby()`: same rarity 45/45, different 65 plainer / 25 rarer, always 10 surprise (`LUCKY_ODDS`). Every child hatches small and is raised; bred young pay 50 when grown (`grownPrize`), others 200.
- `eyeAt` now covers every design whose eye the search missed, checked for all 123.

## Tutorial, shop and bag (v207)
- `guide.js`: tutorial. `user.tut` 0-5 is the step, 9 (`DONE`) is finished; saves that already have fish count as finished. `plan[step]()` looks at the screen and returns [element, text]; the hand (`.hand`) and bar (`#coach`) follow it. `opens`/`shutTile` lock main menu buttons; Pembiakan opens with the first adult. Skip: gear, "Langkau tutorial". Owner test: UJIAN, "Cuba tutorial dari mula".
- `shop.js`: `SHELF` = six youngsters a day (2 Common, 2 Uncommon, 2 Rare; one male, one female each), design secret and preferably one the player lacks. Epic and better are never sold. `inventory()` is Beg Barang with use buttons; supplies are bought in the shop; the daily gift is in Misi & Ganjaran.
- New players start with `START` = 300 coins, so a grown fish cannot be bought at once.
- Care shows two bars; health (<60) and joy (<40) only when low.

## Sky, schedule and the large field (v210)
- `sky.js`: Malaysian time and one weather for all. `loadSky()` reads MET Malaysia's forecast for Kuala Lumpur (api.data.gov.my, no key; credit it in the game). `showers(day)` turns morning/afternoon/night into showers at hours drawn from the date; a storm is 40 minutes, two a day at most. Without the forecast the date alone decides.
- `epicBy`, `wildBy`, `legends`, `zones`: which fish at which hour, weather and kind of place. Every Epic except the limited one must be in `epicBy`. Players see hours; the place shows only after they meet one (`user.met`).
- Epic and Legendary come from the rice field (and from breeding a parent, or the limited pack), never from the shop or the breeding surprise.
- Field: `COLS` x `ROWS` plots, 6 minutes, 18 scoops. `inZone()` decides what kind of place a spot is. Purple 1.6% of bubbles in the right place; the python guards Epic. A Legendary is decided when the trip starts (`LEGEND_ODDS` 5% while its hour and weather last) and comes up once the player is in its place.
- Measured with a perfect player: Epic in about half the trips, Legendary 3 to 5%.
- Owner test menu: hour, weather and "Legendary pasti keluar" (`window.skyForce`).
- Top-level names are shared by all scripts: concatenate the files and `node --check` them to catch clashes.

## Practice, talk and prices (v211)
- `train.js`: practice walks (`T.train` 'cedok' or 'ular'), offered before the first trip and in "Cara mencari ikan". They use no trip and lose nothing; 100 coins once each, and the first scooped fish is kept. `trainStep`/`snakeCoach` say what to do; guide.js draws it. The first real pythons are coached too until one is beaten (`user.trained.ular`).
- Talk: `ikan_find` also takes Epic finds, Rare fish raised from the shop ('besar'), rivals from the 4th up ('laga') and newcomers ('baru'), 6 an hour, apart from the 8 for Legendary/Mythic. Only Legendary, Mythic and notices slide in as announcements. Weather and hour lines are made on the phone from the shared schedule (`skyLines`), never stored. Never invent players.

## Scarce fish, secret catches, no waste (v212)
- Sawah odds: `BUBBLE_ODDS`, `STIR_ODDS`, `BLIND_ODDS` in sawah.js, purple share in `places[0][3]`, gaps in `T.next`/`T.spawn`. Measured with a perfect player: 2 plain fish and 0.4 Epic a trip; an ordinary one gets about half.
- Every caught fish is a youngster whose design stays hidden (`adopt({...x,grow:true})`). Catching it reveals only where its group keeps (`user.spots`); `user.met` is filled when it is grown. In the talk, fish 999 means a secret wild catch.
- `noNeed(key)` in shop.js is the one rule for when an item would be wasted: medicine below `SICK` 70, mirror below `BORED` 50, vitamin only for young fish, food below `FULL` 97.
- First breeding is taught (`farm.learn`, `spawnCoach`, phase 'try' with one free egg) until finished once (`user.trained.biak`). Leaving early asks for a second press.

## Sokong: support and numbered fish (v213)
- The coin pack (gacha.js) is gone. The five limited fish are all Legendary, 20 of each ever, each with its own number, chosen by the player and never random. There is no Mythic for now.
- `server/support.sql` (run after ikan.sql) holds the payments, the stock and the wall. `ikan_h_paid(user, sen, ref, false)` is the only way in for a real payment and is not callable from outside; a payment webhook must verify the signature, then call it with the company's reference. `ikan_cfg.pay` stays false until payment is open.
- `ikan_series.total` is a promise to the players: never raise it. A new series means new fish.
- RM2/5/10/20 give 200/500/1,200/3,000 coins and 0/1/2/4 picks. Level (tag, gold name, gold border, diamond border) goes by the sum. Unused picks wait for the next series.
- `supSync()` makes the save follow the server: coins once per payment (`user.sup`), and exactly the numbered fish on the account (`records[id].no`, `.of`). Numbered fish cannot be sold or bred.
- The owner's "Cuba" and "Kosongkan ujian" write rows marked `test`: seen only by the owner on the wall, with separate numbers. Check there are none before opening payment.

## Payment through SociaBuzz (v214)
- The player copies a code (`IKAN-<tag><check letter>`, `ikan_h_code`) into the message on the owner's SociaBuzz TRIBE page. SociaBuzz posts to the edge function `ikan-pay` (server/ikan-pay.ts, no JWT; the `sb-webhook-token` header is the check) and `ikan_pay_notice` (server/pay.sql) gives the reward once per notice. SociaBuzz's `id` is not unique per payment; the reference is a print of the whole notice.
- Only a fingerprint of the token is stored. Notices without a good code, in another currency or under RM2 wait in `ikan_inbox`; the owner matches them under Panel owner, Bayaran. Other amounts are split into 20/10/5/2.
- Payment cannot be opened before a notice with the right token has arrived (`pay_seen`). Before that only the owner can reach the pay screen.
- SociaBuzz makes the giver tick "not for a commercial transaction" and "18 or older". Do not open payment to everyone until SociaBuzz has agreed to the rewards.
- `server/claims.sql` (after pay.sql): "Dah bayar tapi hadiah tak masuk?" lets a player report an amount and name; it gives nothing until the owner matches it to a payment in the inbox. `ikan_cfg.pay_tags` lists accounts that may pay while payment is closed.
- `server/match.sql` (after claims.sql): a report with the email used at SociaBuzz finds its payment by itself, before or after the notice arrives; only a fingerprint of the email is kept. Names are public on the SociaBuzz page, so a name is never enough for an automatic reward.

## Turning the screen (v221)
- `#turn` asks for one press (`#land`: full screen and landscape lock) instead of turning the phone. When a phone is landscape but the browser's bars leave under 82% of the height, `checkThin()` (wide.js) offers full screen; "Main macam ni saja" silences it until the next visit. Not shown on trips, in fights or while feeding.

## Own name, app on the phone, shared link (v223)
- `welcome.js`: `askName()` asks for a name before anything else while `noName()` (still "Pemain" or the server's "Pemain xxxxxxxx"), and before paying. If the name is taken at login, the question comes back with the reason. Tests must answer it.
- `keepView()` offers the game as an app: Chrome's own prompt when there is one, otherwise steps for Android, iPhone or an in-app browser. Offered once (`user.trained.pasang`), then under the gear. `app/` holds the manifest, icons (mask-* keep the fish inside a round icon) and share.jpg, the 1200x630 picture for shared links; the og: tags in index.html need full addresses, so change them if the site moves. There is no service worker, so an installed game always loads the newest version.

## v224: supporter art, stress test, cooler phone
- Art from ChatGPT cut from magenta: `ui/plate1-4.webp` (wall, border-image), `ui/thanks1-2.webp` (chat card), `ui/sup1-4.webp` (medals). Wall is two columns.
- `server/fast.sql` (live as migration ikan_laga_fast_feed): partial indexes for hidden and news rows; `ikan_news` always includes up to 3 notices of the last day. Before it, every poll read the whole week of chat.
- Client feed: after a poll with something new the next one overlaps by 8 ids (a lower id may commit later), `had` removes doubles; notices go first in `shouts`, are shown once on a later visit (`ikan-news` in localStorage, set when shown) and stay pinned in the feed; at most 5 shouts wait. `skyLines` is kept 30 s; `chatRows` repaints only on change.
- Drawing: `pose(..., px)` paints the fish only as large as the glass shows it and only the rows it fills (`canvas.half`). `render` is held to about 60 pictures a second, the hub 30, about 1 behind a box; the title 30. No blurred shadow in hub and title.
- Never load-test the live server: FRUIT MY shares it. Load tests used local Postgres db `stress` with pgbench: 1,000 players' calls (130 a second), p95 3.5 ms.

## v225: practice first, new share picture
- `tripMenu` opens `trainAsk` until `user.trained.cedok` is set; there is no skip button. Leaving early asks again next time. The python practice stays optional.
- Share picture is `app/share2.jpg` (new name, because chat apps keep the old one by address). Give the next one a new name too.

## v227: moving to Cloudflare (Workers static assets)
- The dashboard no longer offers Pages. Worker `ikan-laga` from this repo, production branch `game/v11`, no build command, deploy command `npx wrangler deploy`; `wrangler.jsonc` serves only `v11`, and `v11/_headers` sets caching. The online part runs on `ikan-laga*.<account>.workers.dev`, `ikan-laga*.pages.dev` and GitHub.
- When the address is known: og: urls in index.html, Supabase redirect URLs (owner does it in the dashboard), then forward the old GitHub address and carry over progress kept only on the phone.
- v230: live address https://ikan-laga.ikanlaga.workers.dev/ (Google login works there). The script at the top of index.html forwards the GitHub address and carries the save and sync notes in the hash; the new side takes them only from that referrer and only when it has no fish. Logins are not carried. Keep GitHub Pages on for this. A new address means changing NEW in that script, the og: urls, the pattern in online.js and the Supabase redirect list.
- workers.dev is meant for hobby projects, so a domain is advised before a public launch or payments.
- Full screen: Chrome drops it when the player leaves the app; the next press in the game brings it back unless `stayThin` (the player turned it off).

## v231: easier practice, no peeking in the basket
- The basket shows the BABY picture; the kind of a caught fish is secret until it is grown (bite news names only the rank).
- Practice: `openField` joins the first two plots and thins the rice; the bubble (`trainBubble`) comes 1.8 to 2.1 units straight ahead; `T.aim` draws a yellow arrow and lets the view lean to it while walking; hints ask to turn only beyond 0.8 rad. `work/tq.py` plays 300 practices by following the hints.
- v232: app manifest id is "/". The owner reported that a tap on the installed icon did not open the game (Chrome site settings showed instead, which is the long-press entry); manifest and start page checked fine, cause not proven.
- v234: installing is one press again (`keepNow`): it leaves the full screen and unlocks the turn before `prompt()`, because the owner's app installed from inside the full-screen game would not open (cause suspected, not proven). `appinstalled` says when to press the icon; `keepView(true)` shows the way through Chrome's menu (the three dots may be at the bottom).
- v235: v234 still did not open on the owner's phone. The manifest moved to `/manifest.webmanifest` with the plainest settings (standalone, no orientation, root paths); the game goes full screen by itself at the first press. Next step if it still fails: his `chrome://webapks` page and what a single tap does.
- v235 opened from the icon on the owner's side (plain manifest, one-press install). Keep it plain.

## v236: iPhone
- `pose` cuts its strips on whole pixels (seen on an iPhone as lines across the fish) and looks up the matching part of the photograph. Never place strip edges on fractions of a pixel. `work/se.py` checks it.
- An installed iPhone app has its own memory apart from Safari: `appHello` asks once to log in again.

## v237: iPhone screen, purple bubble in the python practice
- Insets are the variables `--st --sr --sb --sl` (top of ui.css); `main.wide` swaps them when the game is turned on an upright phone. Never use `env(safe-area-inset-*)` directly inside the game; upright boxes (#typing, #naming) do. `work/ip.py` shows both ways with iPhone insets.
- A bubble fades in from `full-life`: the practice prize had both at 1e9 and stayed invisible. Keep `full` 1 above `life`.
- The hint bar of a trip sits at the top; while the python looks, only its own big warning is shown.
- v238: an iPhone keyboard follows the phone, so the turned game types upright until the player unlocks rotation and turns the phone (`noLock` texts on #turn and #typing). Held sideways, #typing is one row and #naming is low, clear of the keyboard.

## v239: the game's own keyboard
- `keys.js`: `sideKeys(dialog,input,label)` lays a keyboard the way the game lies while it is drawn sideways on an upright phone (`turned()`), for #typing and #naming; "Telefon" switches to the phone's keyboard (needed to paste). Keys act on pointerdown, but the two that close the box act on click, or the press falls through to the button behind. `work/kb.py` tests it.

## v240: Mythic, five-day gift, Farm Saya
- Fish 124 Merdeka Star is the only Mythic: `MYTH_ODDS` .005 per Sawah trip, any hour and place, red bubble (35% guarded by the python). It cannot be bred. `window.mythForce=1` forces one for tests.
- Fish 125 Crimson Star is `giftFish`: only from day 5 of the gift, once an account, never sold or bred (`kept`). It is in `limitedFish` too, so every pool skips it.
- `gift.js` + `server/daily.sql` (`ikan_daily`): the server's Malaysian date decides. The save adds each row once by `user.giftId`. Every day also gives `supply()`. Guests keep the old 100-coin gift by the phone's date. Gift trips are `user.trip.extra`, on top of `NETS`.
- `rack.js`/`rack.css`/`rack/`: tile 4 opens Farm Saya (`rackOn`), ten tanks a page, a slot is a tank. Feeding takes pellets like the feeding room does; water is `record.water`, changed once a day for health +5 and joy +10, with no harm if left. `slots()` is only the "tank is full" box now. Tests: `work/rk.py`, `my.py`, `da.py`.

## v241: teasing the Mythic
- Trip menu: `mythBar` / `mythView` show a shadow with a moving beam (`.myth.hid`); once `foundKind(123)`, the whole fish.
- Sawah: `T.peekDue` / `T.peek` / `drawPeek`, a far red leap that cannot be caught. It always comes 18 s before a real Mythic, and in a quarter of other trips. Test: `work/mt.py`.

## v242: bug reports
- Tetapan > Lapor masalah (`v11/bug.js`, `server/bugs.sql`, `ikan_bugs`). Guests may send too (30 an hour together); an account five a day. `window.oops` (reef.js) keeps the last two errors. The owner reads and answers under Panel owner > Masalah pemain. Test: `work/bg.py`.
- The game is shared with the public since 29 Dec 2026 and payment is open: ask the owner before pushing to `game/v11`, unless he asked for that change.

## v243: login needed
- `mustLogin()` (online.js): the title button is the Google login until there is an account; a phone that logged in before may play when the server is away. Local pages (no `NET`) and tests with `guest:1` in `IKAN_TEST` still play as guest. `outside()` helps people out of TikTok, Facebook and similar, where Google refuses. Test: `work/lg.py`.

## v244: feeding was broken from v240 to v243
- `rack.js` had a `function pour` that replaced the one in `feed.js`, so nobody could drop food and new players stuck at tut 1. All scripts share one global scope: before every release check for repeated function names (`work/dupes.sh`) and run `work/fd.py` (real taps in the feeding room) and `work/q1.py` (the whole tutorial).

## v245: gifts to everybody
- `server/gifts.sql`: insert a row in `ikan_gifts` (coins, note) and every account older than the row gets it once at its next login (`thanksSync` in gift.js, `user.gifts`). Test: `work/gf.py`.

## v246: phone notices, Kedai
- `v11/push.js`, `v11/sw.js` (at the root of the site, no file cache), `server/push.sql`, `server/ikan-push.ts` (edge function `ikan-push`), cron job `ikan-push` every two minutes. FRUIT MY's `push-send` and `fruitmy-push` are separate; never touch them.
- `ikan_h_push` reads the save: full grown, hatched, hungry, daily gift. Its growth numbers repeat `pace`/`HUNGRY` (grow.js) and EGG+FRY (breed.js); change both together. Asked once after the tutorial (`user.trained.notif`); on an iPhone only inside the installed app. The keys made themselves and live in `ikan_push_keys`. Test: `work/pn.py`.
- Tile 2 is called Kedai.

## v247: Arena (PvP)
- `v11/pvp.js`, `v11/pvp.css`, `v11/pvp/` (art), `server/pvp.sql`. Matches are against copies of other players' fish (or the computer, tagged Lawan Latihan, half the points). The match engine is `arena.js`; `d.row` replaces a `rivals` line.
- The opponent plays at the level of the player's own points (`PVP_TUNE`), so people climb to where they win about half. After any change run `node work/bal.mjs`; rules of points are tested by `work/pq.py`, the screens by `work/pv.py` (wide) and `pw.py` (upright phone).
- `RANKS` (pvp.js) and `ikan_h_rank`/`ikan_h_step` (pvp.sql) hold the same steps. Kayu to Perak never drop; from Emas three losses are forgiven (shield). Seasons are two months, weeks start Monday. Coins go through `ikan_pvp_pay` and `user.pvpPaid`.
- `ikan_cfg.pvp` opens it for everybody; until then only the owner sees the door (`window.pvpFree`).

## v249: Jurus (work branch first; live only after the owner says so)
- `me.soul` 0-100 fills with bite 6, lash 10, good dodge 16, Kembang 24 (`SOUL` in arena.js). At 100 the button JURUS lights: `ULT` 0.85 s wind-up in which everything stands still, then 3.4x attack, breaks the guard, 1 s stun. About 1.7 per match.
- To keep the old win rates: ladder rivals have 1.2x spirit (`newDuel`), `PVP_TUNE.foeHp` [1.6,.8]. Check with `work/bal.mjs` and `work/lad.mjs`. The button's own rim is the gauge. Button art will replace the plain circles.
- Buttons use `laga/*.webp` (cut by work/artl.py), names Gigit, Libas, Elak, Kembang, Jurus. Lesson: `d.learn` + `learnStep/learnTell` in arena.js, `trained.laga`; runs inside tutorial step 4 and once for older players (`learnAsk`, 100 coins). Time stops until the dodge is pressed; after 3 misses it moves on. `helpMove` lights the right button against the first 3 rivals and in rank Kayu. Test: work/le.py.
- Farm Saya paints its tanks on one canvas (`drawTanks`, called from `render` in reef.js). Animated DOM layers inside a filtered shelf slid out of place and went black on the owner's phone when the game is drawn rotated. Avoid `filter` on a parent of animated elements. `rack/tank3.webp` is the old-water tank.
- Layer audit (v250): no animated element may have a parent or child with `filter`, `mask` or `backdrop-filter`. `work/runs.sh <test>.py` runs a test with `scan.js` in the page and writes offenders to /tmp/scan.log; `work/tour.py` and `tour2.py` open every screen on an upright phone.
- v251: step 5 of the tutorial never ended for anybody with a login (`user.day` is only set for guests). Test the tutorial with a login too: `work/ql2.py`.
- v252: Laga Ikan opens `lagaMenu()`, two art cards (laga/arena.webp, laga/cabaran.webp); `arenaMenu()` is the list of computer rivals. Without `pvpFree`, or in the tutorial, it goes straight to the list. Test: work/way.py.
- v253: Arena open to all (`ikan_cfg.pvp=true`, 29 Dec 2026). `newsView()` in gift.js tells what is new once per player; raise `NEWS` for the next one. Test: work/nw.py.
- v254: the ring is green while a dodge works (`PRESS`, `dodgeNow`); the match lesson is compulsory (`trained.laga`) before any match; foeAtk [2.4,2.3] (work/bal2.mjs models people who follow the green). White bubbles are 20% fish, 22% useful, 58% rubbish or eel; purple, gold and red always hold their fish (work/buih.py, emas.py). The texts now say so.
- v255: `tasks.js`, Misi harian: `did(kind,n)` counts, `user.tugas` keeps the day; 3 x 50 coins + 150 and a vitamin. White bubbles 35% fish (45/20/35, Rare share unchanged). News 2 is about the missions. Test: work/dm.py.
- v256: the talk (`server/talk.sql`): no lines for matches won or raised Rare fish; newcomers share one line; new best rank told from Perak, Juara Arena and the weekly champion (`ikan_champion`, cron `ikan-champion` Monday 00:01 MYT) get a banner; 25/50/100 kinds told once (`user.kolek`). Weather: only rain or storm starting and a Legendary. Test: work/ch.py.
- v257: field bubbles come up where the player looks (`addFish(...,ahead)`), with the rice before them lying down; first one after ~10 s, then every 18-34 s. First trip of every player holds a sure Epic (`firstTrip`, `user.trip.lucky`). The tutorial ends with a button to the field. `work/sawahbot.py N [first]` walks whole trips with the real rules (slots are subuh/siang/senja/malam); `work/first.py` checks the pages.
- v258: guests play the tutorial, then `gateView` asks for the login (`guest.js`; `GUESTS=false` in online.js = login first again). A trial save never replaces a richer account (`hello`). From TikTok/Facebook the fish travels in `?bawa=` (`fishLink`), read and checked in the head of index.html. Anonymous counts: `server/steps.sql`, owner panel "Perjalanan pemain baru". Tests: work/gu.py, gu2.py. `work/dupes.sh` now also finds const/let names declared in two scripts (one clash stops the whole second file).
- v259: field walk faster (`WADE` .42 to .68, `CREEP` fixed at .26, `gait()`): up to the green ring is calm, beyond it fast. Button #slow (`T.slow`, `slowLook`) holds the calm pace, glows near a bubble or python, and lets go after every scoop; the practice teaches it. Tests: work/sl.py, tq2.py, sawahbot2.py.
- Payments from abroad: `ikan-pay` counts `amount_settled` (MYR) when `currency` is not ringgit (29 Dec 2026, first one was SGD 1.67 = RM5).
- v260: `kad.js` + `server/profil.sql`: tapping a name or a line in the talk opens that player's card (`profileView`, best grown fish first), congratulating is a button there. `shareView`/`fishCard` make a 1080x1350 picture to share, offered when a fish is grown, a Limited one is taken, in Farm (`tankCard`) and on one's own card. Artwork still to come: `ui/kad.webp` (card), a banner for `.pCard`. Test: work/kd.py.
- v261: `#hurry` / `ahead()`: "PERLAHAN!" banner, sound and pulsing button when walking fast towards a bubble or python within 3.4; after the python scene `T.slow` turns on by itself. Artwork `ui/profil.webp` (player card) and `ui/kad.webp` (fish card). Test: work/hu.py.
- v262: a drawn Legendary comes up anywhere 75 s after it was due (`T.legendBy`), so it is not lost when the player never reaches its place. `work/semak.py` walks trips in all 12 kinds of sky and checks that every fish, python, leech and bubble comes up.
- v263: in the tutorial a second empty net gives 3 larvae (`emptyNets` in feed.js); an empty net offers "Cari lagi" first; the note under the title button has its own ground. Tests: work/sk.py (old saves carried on), sk2.py.
- Harta Kampung and the locked chest (branch `game/sawah-baru`, preview only until the owner agrees): `harta.js`. `T.harta.id===PETI` is a chest; `user.peti={k:[0,0,0],dry}`; `keyDraw` in `fillBasket` turns trash or useful scoops into a missing key; `petiOpen` pays before the show. Stand-in pictures: h1-h12, h21 (chest), peti2 (open), k1-k3. Tests: work/ha.py, pt3.py.
- Pusaka Hitam (fish 126, `PUSAKA`=125): only from the chest, 3% each, sure at the 20th, one a player, with an endless running number from the server (`server/peti.sql`, not on live yet; `record.siri`, not `no`, because `supSync` removes unknown `no`). `loadPeti`/`petiSync` keep fish and number together. Test: work/pe.py.
- Sawah Baru: banks no longer stop the player (`T.climb`, slower while stepping over), only the edge of the field. Chest: always a youngster of Rare or better (74/22/4, `prizeFish`), an old thing, 3 trips or 2 vitamins, 100-200 coins. Set prizes are trips, vitamins and youngsters, not coins. Test: work/wk.py.
- v264: purple bubbles 4.5% (was 2.6), `LEGEND_ODDS` .12 (was .05; about 1 trip in 35 over all hours). `user.trip.dry` counts trips of a minute or more without an Epic; after `DRY` (5) the next holds a sure one (`sureTrip`), told on the place card. Test: work/dry.py. Harta Kampung stays on `game/sawah-baru` until the owner says so.
- v265: in the short screen inside TikTok/Facebook the lesson wrapped to two lines and hid the water surface where the larvae come up. `#farm.catching` puts the lesson at the bottom; beginners get 1.6x the time (`farm.calm`). Tests: work/tt.py, tt2.py (whole tutorial at 360x560, no full screen). Note: step `laga` in ikan_steps means the first fight is won.
- Sawah Baru: the artwork of the 12 old things is in (`explore/h1..h12`, cut by work/set3.py). Each set also gives one fish of its own: `setFish` 126 Ais Kepal (Epic), 127 Batik Nenek (Epic), 128 Songket Merah (Legendary), as a youngster with an extra slot (`setFishGive`, `setView`); `hartaFish(id)` = only from the book, never sold or bred. Test: work/hs.py. Still a stand-in: fish 125 Pusaka Hitam.
- v266: Sawah Baru is live (30 Dec 2026): Harta Kampung, the chest, `server/peti.sql`, banks to walk over. Fixed: on top of a bank no bubble ever came up (`high` in `addFish`), and scooping dry land cost a scoop (`dryNet`). `NEWS`=3 is one window about the three new things (`newsHarta`); older news is gone. The player card also shows Epic+ youngsters while they grow (`fry` in server/profil.sql, `rareFry`). Tests: work/fuzz.py N (random trips, some standing on a bank), kf.py, hs.py, nw.py.
- v267: outside the hours of the four Legendary fish a trip still holds one 1.5% of the time (`LEGEND_OFF`, `sky.leg`), because day players had no chance at all (91 Epic, 2 Mythic, 0 Legendary on 30 Dec). In their hours it stays 12%. Test: work/lg15.py. The pink rim on fish 128 is gone.
- v268: an announcement in the talk used the class `news`, which later became the big news window, so its gift picture filled the box. It is `.notice` now, and the banner is `#shout.told`. Test: work/pg.py.
- v269: a new supporter gets a banner on every screen (`big`, `shoutNext`), and `supNews` tells the supporter once that the reward is there (`user.supTold` = last payment told; opening Sokong counts as told). Test: work/sn.py.
- v270: `LEGEND_ODDS` .12 to .08 (18 Legendary by 14 players between 18:00 and 22:30 on 30 Dec, 105 Epic). Outside the hours 1.5%, chest 4%, Mythic .5% unchanged. Review Mythic only after three days of 5 or more.
- v271: on the title inside Threads, TikTok, Facebook (Android), new visitors get "Buka dalam Chrome" first and "Main di sini" below (`atDoor`, #stay). 30 Dec: 214 finished the tutorial inside an app, 137 pressed to leave, 58 arrived. Steps: keluar = pressed, pindah = arrived (also `?dari=app`). Test: work/dr.py.
- v272: `atDoor` also for a visitor halfway through the tutorial; the fish travels in the link (`fishLink`).
- `tahun.js`: main menu button #edisi and fireworks (31 Dec to 3 Jan). Take it out afterwards.
- Branch `game/tahun-baru` (not live until the owner says so): "Raja Lubuk", the giant, fish 130 (`EDISI`=`GIANT`=129), 27 ever, one choice (RM5), no closing date: it ends when all 27 are taken. `server/edisi.sql` (not applied) adds `opens`/`until`/`cost` to `ikan_series`; only the owner sees the fish until `opens` is set. Tests: work/ed.py, gt.py, tp.py.
- `giant.js`: the giant is 1.35 times as big and swims in the main menu and the aquarium like a fish in the feeding room: left, right, a quick flip. Touched, it turns to the player and flares: the side picture `130.webp` is bent into the front one `130f.webp` with WebGL2 (`130f.json`, work/gf.py). No film: the owner found that shape and colour changed. Without WebGL2 it only swims. Same strength as the other numbered fish. Test: work/gt10.py.
- v273: Pusaka Emas has its own artwork and is called Pusaka Hitam. Owner only: Koleksi has "Buka semua ikan" / "Tutup ikan percubaan" (`ownerAll` in owner.js; `user.tried` = the ids that were added, closing removes only those). Test: work/oa.py.
- v274: the prize screen of the chest says PUSAKA HITAM too.
- v275: Raja 2027 is on the live site but only the owner sees it (`hiddenFish`, `opens` 2099). `server/edisi.sql` applied.
- v276: Raja 2027 has new artwork and the film; still only the owner sees it.
- v277: Raja 2027 swims both ways with real turns; colours of the film matched to the pictures; still only the owner sees it. Test: work/gt8.py.
- v278: a touch during a turn is remembered (`GS.wish`).
- v279: the flare is the drawing instead of the film (the owner found the film odd there). Tests: work/gt8.py, gt9.py.
- v281: Raja 2027 is called Raja Lubuk, "Ikan laga gergasi" (never "betta" in player texts), no closing date, fireworks only in its window. Waiting for artwork: window background, icon, a main menu background for this fish.
- v282: the window of Raja Lubuk reminds to paste the code.
- v283: artwork of Raja Lubuk is in: `lubuk.webp` (main menu background while it is the chosen fish, `lubukShow` in wide.js), `lubuk2.webp` (its window and icon), `ui/ring27.webp` (icon frame). Test: work/lb.py.
- v284: Raja Lubuk is open to everybody (31 Dec 2026, about 5 in the morning). News 4 (gift.js) tells it, and only while the edition has fish left.
- v285: owners of Raja Lubuk get a banner in the talk when they take it, a badge and a frame round their messages, and a line in their player card. `server/raja.sql` adds `king` to ikan_h_row. Test: work/kg.py.
- v394: Hulubalang has a living profile picture (`border/dp/hulu`, made by dp3.py from one drawing): `ownDp` in border.js gives it to whoever shows him as their fish, `faceOf` for others; the owner goes back to his blue one with any other fish. Test dp4
- v393: Hulubalang in full detail: pictures at the size of the drawing (1180 wide), canvas 1400 for him alone (`HD`, `resize.hd`: screen up to 2500 wide, others 1800), pose() reads finer pictures (R). Flare: a touch anywhere on him, remembered until the pictures are there (`GS.wish`), and a plain version without WebGL2 (`flareFlat`); `user.giNote` (owner only) tells what his phone did, because the owner said he did not flare there. Test hu2
- v392: Hulubalang 1.5 (was 1.16, the owner found him small); his fins may pass behind the top bars. Still owner trial
- v391: Hulubalang, fish 243 (`HULU`=242), the next giant of support, owner trial only (OWNER, Uji ikan giant): his two drawings, cut by work/giant2/potong.py, bent into each other by points in work/giant2/peta.py. giant.js now knows several flaring giants (`GFLARE`, `giNow`, `gbOf`; the json holds w, h, sh). Not in ikan_series yet: number of fish, price and opening still to be decided by the owner. Test hu1
- v390: coins are earned by hunting: fish from the field sell for 50, 80, 200, 500, 2,000, 5,000 (Common, Uncommon, Rare, Epic, Legendary, Mythic; `WILD_VALUE`, `fromField`), straight from the bucket 40%; bred and shop fish keep the small price, or breeding would print coins; rewards for kinds collected 100 and 300 (were 300 and 1,000, the source of two thirds of all coins). Test hg
- v389: the price of vitamin is in `supplies` (wide.js); v388 missed it
- v388: vitamin 300 (was 150): the owner wants coins to be spent and earned again; pellets, medicine and mirror stay cheap for new players
- v387: fish of the shelf 1,000, 2,000, 5,000 (2 and 3 January: the middle player holds 1,980 coins and adds about 1,100 a day; look again after two or three days)
- v386: the shelf of jars is open to everybody (KACA_OPEN); no youngsters in the shop any more. Test ko2
- v385: shelf of jars changes every two hours (`KACA_H`); its top row is one flex line (`.kcTop`): Barang in bright gold, Ikan Limited beside the coins, the coins away from the edge. Still owner only. Test kd2 W H inset
- v384: shelf of jars 2 Common, 3 Uncommon, 1 Rare (his last word). Still owner only
- v383: shelf of jars by his wish 3 Common, 2 Uncommon, 1 Rare; now every Common, Uncommon and Rare of the field comes round (13, 36, 38), also the kinds that were wild-only. Still owner only
- v382: by his wish the youngsters leave the shop once the jars are open: `kedaiGo` opens the shelf of jars, `shopView` keeps only the supplies (button Barang on the shelf, and wherever medicine or food is missing); prices 1,000, 2,500, 6,000. Still owner only (KACA_OPEN). Test kc
- v381: Ikan Pilihan (`kedai.js`, `kedai.css`, `kedai/balang.webp` behind and `kedai/kaca.webp` before the fish, drawn by work/kaca/buat.html): six grown fish with names in glass jars, the same for all, changed every three hours Malaysian time (`kacaShelf`, packs dealt to the end so every kind comes round); Common 600, Uncommon 1,200, Rare 3,000, one of each a shelf; never wild-only, limited, event or above Rare. Owner only until KACA_OPEN. Test kc
- v380: owner 3 January: only Legendary and Mythic stay without a name in the Buku Baka; a Legendary of the book that is itself a parent (238) is dark and called "Legendary rahsia" until the player has it (`hush` in bakaPage); all other parents have name and colour
- v379: the owner's WhatsApp channel (`channel.js`, `WA_LINK`): green button in Tetapan, in the chat and under any notice whose text has "channel whatsapp". Test wa
- v378: Kongsi koleksi (`koleksi.js`, `koCard`): every fish of the player in one 1080x1350 picture, best three large, counts by rarity, cells that shrink with the number (`koFit`); buttons in Koleksi (from 4 grown fish) and in Kongsi farm (`o.more`, `o.tall` in shareView). Test ko
- v377: two saves and no answer (`choice`) meant nothing was saved online any more: the question (`choose2`) now comes back every three minutes in the menu, shows when the last fish of each came (`lastFish`), marks the newer one and asks twice before the older one wins; the phone save given up stays in localStorage `ikan-laga-ganti`. Mythic of Joran Atuk stays 1% (owner, 3 January). Test pr
- v376: a page of the Buku Baka reads like a sum (`bakaPage`, `.bkSum`): parent + parent = secret fish; parents in full colour, a button under each missing one goes to where it is found (`bakaSpot` names the place of Joran Atuk), Kahwinkan in the third card once a male and a female are there; the clue only where a parent is secret. Test pg
- v375: Moyang Atuk is open to all (`MOYANG_OPEN`, `moyangReady`, server/moyang.sql: ikan_kail_giant checks the 80 kinds in the save and the five numbered Mythics; kept as kind 111 of ikan_kail_myth). Mythic of Joran Atuk about 1% (was .25) with Joran Naga at Lubuk Purba, none twice before all five (`kailMyths`), sure after 150 catches (`KAIL_MYTH`, `kailBest.mdry`); bots need some 380 casts for the five. Test gi
- v374: Buku Baka tells the sex of each parent owned (`bakaOwn`, `bakaNeed`: "Dua-dua jantan. Cari seekor betina"); Joran Atuk keeps a second fish of the other sex of every kind that is a readable parent (`kailPair`, sure on the next bite); field: plain fish far more often (blind 1.5 to 15, white bubbles 35 to 50, rice 5 to 35 per cent, Rare as scarce as before), half of them parents still missing (`bakaWant`, in the sex lacking). Test sx
- v373: Moyang Atuk, fish 242 (MOYANG, `moyang.js`), the giant for all 80 kinds of Joran Atuk. Owner only (Panel owner, Uji ikan giant) until MOYANG_OPEN; the server function ikan_kail_giant is not written yet. `isRaja` is Raja Lubuk alone, `isGiant` both.
- v372: Joran Atuk pays double (`kailPay`); its fish (not Mythic) can be sold for a small price (`JORAN_VALUE`, `joranSold`): the free tank goes with them, `user.pancing.sold` keeps them out until the kind bites again.
- v371: Buku Baka open to all.
- v370: book closed again until the server part (names, push pace, ikan_baka_cfg.open) is approved; then BAKA_OPEN=true. NEWS=7 is its window.
- v369: Buku Baka and the plain breeding screens are open to all (BAKA_OPEN, ikan_baka_cfg.open). Both parents are named except for Legendary and Mythic, where one stays a riddle; a parent the player owns is bright, others are dark. Home-bred young take 20 minutes, also on the server (ikan_h_push). NEWS=6.
- v368: youngsters are easy to find (with the book, `window.bakaOn`): row in Penjagaan, pill Anak N and `youngView` in Farm Saya, Besarkan ikan ini and vitamin in `tankCard`.
- v367: home-bred young are grown in one hour (was three) without needing food (`pace`, `grow.bred`).
- v366: Buku Baka hints: outline and colours of each unknown parent (`bakaShape`, table ikan_baka_shape), a parent that was tried stays open (ikan_baka_known), Uncommon recipes are open from the start (easy).
- v365: Susun by hand: tap one fish, tap the other (`tankTap`, `rackMove.held`); dragging still works. No list on a tap, the owner found it in the way.
- v364: Susun by hand is dragging (over an arrow the rack turns) or a tap on a tank, which opens the list (`tankPick`); `swapTanks`.
- v363: Farm Saya: Kongsi (`farmCard`, the rack on screen as a picture with the name of the player and of each fish; `shareView` takes {make,title,name,say,text}), Susun by hand (`rackMove`, `handMove`) or in five ways (`rackWays`; `HUES` must get a letter for every new fish).
- v362: pictures of youngsters are painted one at a time and kept (`painted`, `growWork`), which froze the game for seconds after Simpan; the young at home are followed in Pembiakan (`kidRow`, baka.js, owner for now).
- v361: line beside Pilih berulang shows.
- v360: `careAll()` (wide.js) medicine and food for all fish at once, from Farm Saya, Penjagaan and the breeding picker; `sellView` with tabs by rarity and Pilih berulang (the strongest male and female of each kind stay).
- v359: Pembiakan made plain (`breedEasy`, `nestEasy`, `bornEasy` in `baka.js`), shown with the book only (`window.bakaOn`, the owner for now); time of the eggs on the Pembiakan tile.
- v358: Buku Baka (`baka.js`, `server/baka.sql`), owner only until BAKA_OPEN and ikan_baka_cfg.open are both true. 31 fish at 210-240. The pairs are secret: only in the table ikan_baka, never in this public repository.
- v357: owner only, in Tetapan: "Uji butang Kongsi" stages every moment that offers Kongsi (`shareTest` in owner.js); nothing is caught, paid, saved or told. Test ko
- v356: Kongsi at every Legendary and Mythic: the field (a youngster, its design still a secret: `o.rank`), Joran Atuk (`#klShare` while the card is up), day 5, full grown; the share window has Post di Threads (words and link, `threadsLink`) beside the picture. Test ks
- v355: arrows and a swipe to the fish before or after in Penjagaan and on the card of a tank (`fishArrows` in wide.js), not during the lesson. Test pj
- v354: fish of Joran Atuk (not Mythic) marry an ordinary fish: the young are ordinary kinds, +3 strength (`BLOOD`, `breedOdds`; an Epic or Legendary parent is not simply copied, -1 = any Rare). Joran Atuk: presents at 10/20/40/60 kinds (`KAIL_ALBUM`, `kailBest.gifts`, older ones are paid on opening), a new kind is sure after 15 catches without one (`kailSure`, `kailBest.dry`, Common to Epic), three errands a day (`kailErrands`, `kailBest.misi`, button Misi). Tests kl40, kl41
- v353: everybody sees the owner's living picture in the talk; the switch Gambar khas is hide bit 16 of `ikan_look` (now 0 to 31)
- v352: the living picture without its crown (`border/dp/raja2.webp`), the border has one already
- v351: a living picture in place of the fish (`border/dp/raja.webp`, 60 pictures, made by warping one drawing), only for the admin and only on his own screen (`dpOn` in border.js, switch "Gambar khas", `user.dp`); other players still see his fish
- v350: the owner's own border `tauke` (Diraja, only in the admin's list and in `ikan_h_borders` for the admin), its bar Galaksi Biru in bar.js, and the tag OWNER in the talk in place of PENYOKONG (hide bit 2)
- v349: Pilih border shows the tapped border in a talk line that stays at the foot of the window (`#bLine`), also for borders not owned; the fire of Naga Api is lower and softer (`api_naga2.webp`)
- v348: help with the login in three steps (loginHelp in guest.js), with a way to Safari or Chrome from the Google app, other iPhone browsers and after a second failed try; a guest who reports "Tak boleh login" sees the steps first, because nobody can answer a guest
- v347: the borders are told once in a window (border.js, user.bTold); phone news (server/push.sql: ikan_push_news, one row = one notice, 12:00-21:00, only to those away since it came out); the button says Sokong / Ikan Laga, Joran Atuk sits lower
- v346: the thin borders and the living message bars are open to everybody; Naga Api has real fire around the ring and no bar; a border that came with support or Raja Lubuk is put on by itself (user.bOwn) unless the player chose another; the old pictures in border/*.webp may be deleted after a day
- v345: bar.js: the message bars are small WebGL shaders (one hidden canvas copied into each bar in sight; RM2 copper, RM5 moon waves, RM10 gold rain, RM20 crystal, Raja fireflies, Joran caustics), steps down by itself on slow phones (localStorage ikan-bar, one day); owner sees an fps note in the talk; still owner only
- v344: four new supporter borders (border/p), the fish stands in front of the ornaments, every bar has a scene of its own (scenes in border.js: waves, sun and gold dust, aurora with comets, mist and fireflies, ripples); still owner only
- v343: thin set mirrored so both sides carry the ornament (border/k; a new folder because webp is cached for hours), the fish a little smaller; still seen by the owner only
- v342: the thin border set (border/n, 15 borders, api_*.webp = living light, 6x4 sheet) and the bar of light behind messages (gar: gBar, hide bit 8), only for an owner who looks (nu() in border.js); to open to all make nu() return true and delete the old set. The painted message frames of v341 are gone
- v341: message frames (border/m_*.webp, border-image, window.frameOf), a trial on the owner lines only, user.frame is local until the server knows it; the owner may wear every profile border; Akuarium opens at 25 kinds (was 100)
- v340: fix: a function named choose inside a block of border.js replaced the global choose() of reef.js (the fish of the main screen vanished for a few minutes). In blocks use const arrows, never "function name()"
- v339: profile borders for everybody (border.js, border.css, server/border.sql: table ikan_look, RPC ikan_look, chat rows carry b,l,h); each player chooses what the talk shows (rank, supporter, Raja Lubuk); talkRow() draws one message
- v338: border.js (still owner only): the whole fish, measured to fit the hole, in bright water
- v337: border.js (owner only, loaded by owner.js): 12 profile borders with moving light (v11/border/*.webp, hole centred, picture 2.3 x the hole), chosen in Profil pemain, shown on the main screen, in the profile and on his own chat lines (hook window.faceOf). Before opening to all: the server must store and check ownership and send it with chat rows
- v336: Kembali moved beside the cross (42 px both, #inside clears them); Penjagaan: the "Buat sekarang" box sits beside the fish, all buttons in one row, lower buttons on short screens so iPhones need no scrolling
- v335: balik.js: a round Kembali at the bottom right of every window (own Kembali buttons work through it, off in the tutorial), and a version check: a phone that restored an old cached page reloads itself when idle; index.html is no-store (_headers)
- v334: support series 5 of each kind (was 20; server ikan_series.total), tiers say how many can be chosen now; the menu keeps asking for support_info and kail_now until both came (Raja Lubuk and Joran Atuk buttons went missing on a poor line), 12 s limit, faster login retry
- v333: Raja Lubuk shows a running clock to its closing (`edisiLeft`, `data-kira`) on the menu button, its window and the ribbon. Server: one Epic line an hour in the chat (`ikan_find`).
- v332: Joran Atuk quicker to the places: coins at casts 10/25/50/100/150/200 (`KAIL_STEPS`, `kailBest.bonus`; older casts are paid on opening), Joran Purba 2,500 (was 4,100; `murah2` gives 1,600 back once). Every Mythic caught gets a number of its kind from the server (`ikan_kail_myth`, `kailNumber`, record.siri), told once with the number; Legendary has none. Test kl39.
- v331: while the owner has all fish open (`user.tried`), the fishing album shows them too, marked Percubaan; for the eye only, `kailBest` and the counts stay true. Trial fish are hidden from others: `ikan_h_profile` leaves them off the player card (live), and the kinds milestone is not told while they are open.
- v330: windows of Joran Atuk have a thin gold line instead of the bamboo frame, album cards a 2px line in the colour of their rank (`--k` = `kailInk`) instead of the carved frames, by his wish. `bingkai.webp` and `k0`-`k5` are no longer used there.
- v329: Farm Saya has a Susun button (`sortTanks` in rack.js): rarest first, then strongest, youngsters last by size only (their kind stays secret). Tests rs1, rs2.
- v328: fishing album stayed blank on a player phone (names, no pictures). Likely weak network or picture memory, not reproduced: album now uses `thumb/` (15 KB, no filter) and reef.js asks again for any page picture that failed (3 times). Test kl38.
- v327: reported bugs. Live food: a full or timed-out catch now counts for the daily job (`K.told`; before, only leaving early counted) and `q.heal` in tasks.js credits what was caught today. Sawah stick: `grip` keeps steering after a scoop or scene without lifting the finger, a lost finger is dropped (`lift`), no long-press menu inside `#trip`. Test kl37.
- v326: a fished Epic is told in the chat, once for each player and kind (`ikan_kail_catch`); banner only for Legendary and Mythic. Test: kl36
- v325: a phone with a slow clock keeps its login: after a 401 the session is renewed and the call repeated (`call` in online.js). Server: a home-bred Legendary is announced once for each player and kind (`ikan_find`). Test: kl35
- v324: Joran Kabus 1,200 to 700, Joran Purba 3,600 to 4,100 (first new place after some 35 minutes, the third as late as before); 500 back, once, to who paid the old price (`kailRefund`, `pancing.murah`). Test: kl34
- v323: the page never scrolls under the finger (iPhone: the game slid off the screen while tapping): body fixed, touchmove stopped except in what really scrolls, every stray scroll set back (end of lobby.js). Test: kl33
- v322: the place on the board is always in sight while fishing (`kailNo`, `kailPlaceDraw`: medal and No. for the first ten, for others what the tenth weighs), asked once a minute; atuk says who rose or was overtaken (`kailRivalry`). Test: kl32
- v321: the caught fish waves without stairs (leaning strips), 30 frames a second is no longer taken for a slow phone, the box of last catches and the coins keep clear of the clock (`kailEdge`), the help line beside the box (`kailLineX`). Test: kl31
- v320: Joran Atuk on a phone whose screen stays upright (most iPhones): windows take the long side (`.wide #panel.mancing[open]`), Pulang and the other buttons keep clear of clock and camera (`--sl`, `--sr`, never `env()` in a turned screen). Test: kl30
- v319: the prize for the whole index of Joran Atuk is a mystery giant (`kailGiant`: dark shape, bar n/80; `kailBest.full` = when somebody was done). The giant itself is NOT made yet: it must be given to everybody with 80 of 80 before the festival ends
- v318: the festival is asked for by `ikan_kail_now`; the old `ikan_kail_info` always says closed, so games left open with the old list of fish cannot join before they are loaded again
- v317: weights go up by rank without overlap (Common 1 to 2.4 g … Legendary 9 to 12.9, Mythic 13 to 20); the aquarium keeps the heaviest of a kind; the music of a great catch 4 dB lower; pictures that do not arrive are asked for again (`kailLoad`), one after another (`kailQueue`); a slow phone gets a coarser picture (`kailPace`)
- v316: Joran Atuk with the 80 fish he chose (12 13 25 16 9 5, `KAIL`=80, picks in art/explore2/pilihan.json); chance of each rank in per cent on the place page, the guide and the catch card (`kailOdds`); the first of a kind brings coins too; MAX_SLOTS 300
- v315: owner page made simple: the 22 fish of 31 December are locked in, the other 62 come one after the other with two buttons (in the event, or for later); every answer is sent to the server by itself. His ticks on the 62 were cleared once (`user.pilihBaru`)
- v314: Joran Atuk takes any number of fish (`KAIL` in reef.js, table `ikan_kail_fish`; work/kail/jana.py writes everything from the owner's ticks; now a trial list of 38). Owner page: quick ticks with SIMPAN that tells whether the server has them. The trial begins again when the list changes (`TRIAL`)
- v313: twelve new Common fish 073-084 on the owner page, marked for Joran Atuk (078 not used: same fish as 081). Not in the festival yet
- v312: ten new Uncommon fish 063-072 (`v11/baru`, cut at art/explore2 in game/ikan-baru) added to the owner page, marked for Joran Atuk (`NEW` in pilih.js). Not in the festival yet
- v311 owner page "Pilih ikan": each of the 62 fish also gets a use (Joran Atuk, Ketapang, Event lain, Limited, Tak pakai), kept as user.pilih[k][2], with counts and filters
- v310: `kailScore` is the music of an Epic, Legendary or Mythic catch, written in Web Audio on the times of `kailBeat` (riser, blow, three chords, call, bells; wings, dragon). Balanced for phone speakers (little below 135 Hz). `work/lagu.py` renders it offline, `work/ukur.py` measures it, `work/kl5.py` films the frames.
- v309: `pilih.js` (owner only, from Tetapan and UJI): he gives each of his 62 new fish (`v11/baru/`) a rank and a name, kept in his save as `user.pilih` (001-062: [rank 0-5, name]). Read it with SQL before changing kailFish or the swamp. GOYANG louder and longer. Test: `work/kl18.py`.
- v308: the card with the name is back at the top after a catch (he wants it), without the framed picture; the fish below it is big.
- v307: no card after a catch any more: a big fish and its name below it. GOYANG buttons stay 3.6 s (`GOYANG`) and climb a scale (`kailBlip`, `kailFeel`: reel ticks, the bar rings, short buzz). Thinner frame. Test: `work/kl17.py`.
- v306: the fish in the bar was missing in places 2 and 3 (its shape is made from fish 0, which must always load). Test: `work/kl16.py`.
- v305: the first visit is a lesson that must be finished: one guided catch (`K.learn`, `kailCoach`), then three pages (places and ranks with chances, rods, coins). `kailBest.learn` 1 = caught, 2 = done; the same pages open from Cara main. Test: `work/kl15.py`.
- v304: his own logo with the name (`pancing/logo.webp`) on the main menu, the round one (`ikon2.webp`) in the how-to and the end window. Cut by `work/kail/potong3.py`.
- v303: the festival is called JORAN ATUK (he chose it; older notes say Pesta Memancing). Its icon is the old man pulling (`pancing/logo.webp`, cut from the poster) until his own logo comes; the name under it is text.
- v302: the festival has its place on the main menu only, first on the right with Raja Lubuk below it (`#board.pestaOn`); no door in Eksplorasi, by his wish. The owner sees it before it opens. Test: `work/kl14.py`.
- v301: the festival is ready for everybody but closed. `pesta.js` (in index.html) asks `ikan_kail_info`, shows the button, the door and one window, loads `pancing.js` on the first visit, and pays out at the end; `server/pancing.sql` holds opening times, the board (heaviest single fish) and tells the chat about Legendary and Mythic. The owner's trial (`user.pancingUji`) is taken back by itself when it opens. Pictures load per map. To open or close see the end of the sql file. The champions' badge beside the name is still to be made before it ends. Test: `work/kl13.py`.
- v300 (owner trial): festival windows wear a frame of their own (`kailWin`, `pancing.css`), round buttons, album cards framed by rank (`k0`-`k5`), badges and prizes (`kailTop`), how-to (`kailHow`), poster on the first visit (`kailHello`). Cut by `work/kail/potong2.py`. Test: `work/kl12.py`.
- v299: the 24 festival fish are catalog 130-153 (`pancingFish`, `KINDS`=130 without them), hidden from everyone who has none, never sold, bred or found elsewhere. In the trial the first catch of a kind is adopted grown with its own tank (`kailStock`); progress is `user.pancingUji` in the save; `kailWipe` takes all of it back. Test: `work/kl10.py`, `work/kl11.py`.
- v298 (owner trial): his seven pictures are in (`work/kail/potong.py`): three places (water swayed in bands, `kailPlace`), three platforms with a lamp, the old man in eight poses (`ATUK`: where his fists are and how the rod leans), four rods drawn in bending strips, coin, bait, float, slipper, event icon. Poses: `work/kl9.py`.
- v297 (owner trial): the catch has guests from his pictures (cut by `work/kesan/potong.py`, black turned into transparency): lotus for Epic (`kailLotus`), golden bird for Legendary (`kailBird`), fire dragon for Mythic (`kailNaga`, one straight picture bent in strips along `kailNagaWay`); ring, splash, spout and star are white and coloured by `kailGleam`. Times in `kailBeat`.
- v296: selling grown fish was hidden in the details; now `sellView` (wide.js) sells several at once, from Farm Saya, the slot view, a full bucket and a full brood. Care and tank card show a sell button with the price. Numbered, gift and chest fish stay out; one fish always stays; Epic and better ask louder. Test: `work/jual.py`.
- v295 (owner trial): the festival becomes two weeks with three maps (Jeti Kampung to Rare, Tasik Berkabus to Epic, Lubuk Purba to Legendary, Mythic only with Joran Naga), 24 fish, its own coins (first of a kind kept, repeats sold at once, first 25 a day double) and four rods bought in order. Prices come from bots (`work/kl8.py`): 30 minutes a day opens map 2 on day 2-3, map 3 on day 6-7, Naga on day 12. Screens: `work/kl7.py`.
- v294 (owner trial): the catch itself is the show: whirlpool, orb, pillar of light, white shape, reveal, title (`kailFx` timing, `kailGlsl` WebGL light with a plain fallback). Colour effects on the fish removed at his request. UJI plays each rank at once.
- v293: the festival fishes for fighting fish: 15 of the 62 new ones (`v11/pancing/`, names are proposals) and seven effects drawn by code (`kailGlow`, `kailSkin`, `kailShow`). Test: work/kl2.py.
- v292: Pesta Memancing, a trial for the owner (`v11/pancing.js`, loaded by owner.js, opened from Eksplorasi; `window.kailOn` in reef.js): cast, GOYANG, bar; records only on the phone. Test: work/kl1.py (bots and pictures).
- v291: the stroke of the paddle as one round (T.cyc, T.sm, T.act in paya.js; `row2.webp` by work/paya/dayung.py), copies made ahead (`payaReady`), far things fade in. Test: work/py8.py.
- v290: the owner's pictures of the swamp (`v11/paya/`, cut by work/paya/potong.py), frogs, the test window (`payaTest`, `payaCall`, `payaReport` in paya.js). Test: work/py5.py.
- v289: Paya Ketapang, a trial for the owner only (`v11/paya.js`, loaded by owner.js; T.paya next to T.fp in explore.js): sampan, noise, crocodiles, port fish; stand-in pictures drawn as SVG in `payaArt`. Nothing caught is kept. Tests: work/py1.py, py2.py, py3.py.
- v288: news 5: thanks and a hint of the swamp map (`newsView` in gift.js, eyes drawn as SVG). Test: work/nw5.py.
- v287: Raja Lubuk closes 1 Jan 2027 at midnight (`ikan_series.until`, set on the server; never later than promised); its button says LIMITED and the hours left. Test: work/ed4.py.
- v286: "Login tak jadi?" (`loginStuck` in guest.js) for whoever comes back from Google without an account; steps google / masuk / balik, src `ikon` = opened from the icon. Test: work/lj.py.
