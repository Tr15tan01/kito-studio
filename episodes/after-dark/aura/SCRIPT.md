# English After Dark — Ep. 3 "Aura" · script for review

Runtime about 66 s as written, about 60 s with the trims in the notes (plus end cards) · 9:16 · 5 scenes · 38 shots
Cast: **alto**, **gio**, **nina** (her first time on screen, new), **night** (narrator).
Alto and Gio are the same as in `../kind-regards/PROMPT.md`. This picks up right after Ep. 2: Nina texted *"wyd tmrw?"*, and this is that "tomorrow".

**How to read a shot:** time · camera · what we see. Then the line (speaker, delivery), the Georgian subtitle, then SFX, music and the slang card.
**Phone screens** are drawn in the phone UI and are NOT voiced, unless a character reads them aloud. The Georgian goes under the phone as a subtitle.

---

## At a glance
1. **Hook:** 1:12 AM, a 24/7 bakery. An AURA counter over Alto reads 10,000. Nina is holding his phone. In three seconds it hits zero.
2. **Alto's place:** three identical hoodies, forty minutes to choose. Gio warns him about "the ick" (trying too hard). Alto "never tries"… and has a Notes list of 14 *spontaneous* lines, practised 40 times. Gio is his wingman: "Don't talk."
3. **The date:** every rehearsed line lands and the counter climbs to 10,000. Nina asks to see the taxi video, and Alto slides her his phone without looking. Cool move. Wrong app.
4. **The twist:** Nina reads his list out loud. The counter rolls to zero, and Gio "helps" it go negative. Then Nina slides over HER phone: her own list for seeming chill, practised fifty times.
5. **Punchline:** "…Bet?" "Bet." Alto's first real laugh in the series. Gio: *"Excuse me… who won the bet?"*

---

## As built (rendered as `KITO_Aura.mp4`, about 76 s plus 17 s of end cards)
The build follows this script, with these changes for runtime and framing:
- **Cut lines:** N3, I6 ("Number three…"), N5 ("…forty minutes") with the clock insert, and G3 ("Understood. What are my duties?").
- **Shorter narrator lines:** N5, G2, N7, N9 and N10 were tightened. "Three hours earlier" now plays over the room wide, with the time card.
- **Staging:** in the bakery, Gio sits at a low table right behind the date table, so he stays in frame between Alto and Nina.
- **Voice speeds** (from `characters/*.js`): night 1.1 · alto 0.98 · gio 1.06 · nina 1.06. Per-line overrides are in `lines.json`.
- **End cards:** final line 3.4 s, then the slang card and the phrases card, 6.8 s each.

## The new character

**nina**
- Look: about 22. Black shoulder-length hair with straight bangs, a small silver crescent-moon hair clip (her 🌙), an oversized lavender varsity jacket over a white tee, a couple of thin silver rings. Bright, quick eyes: the opposite of Alto's half-closed ones.
- Voice: Kokoro `af_sarah`, speed 1.0 (warm, quick, a little nervous under the cool). Backup to test: `af_kore`.
- Personality: funny and sharp, and acting "chill" exactly like Alto is. Says "bet" a lot, because her own list tells her to.

---

## SCENE 1 — HOOK · 24/7 bakery · 1:12 AM
Mood: a tiny bakery with a pink neon "BAKERY 24/7" in the window. Warm orange glow from the clay oven against the cold blue street outside. Steam. One big round khachapuri on the table.

**1.1 · 0:00–0:03 · WIDE, slow push in through the window from the street**
Inside: Alto and Nina at a tall table, the khachapuri between them. Two metres away, Gio sits alone at the next table, back straight, glass of water, staring right at them.
A flip-digit counter (the same style as Ep. 1's VIEW COUNTER) appears over Alto: **AURA 10,000**.
SFX: the neon buzzing, the oven crackling. Music: `lofi`, low.
> **night** (soft, amused): *This is Alto's aura. Ten thousand points.*
> ეს ალტოს აურაა. ათი ათასი ქულა.
Card: **aura** = ქარიზმა, „მაგრობის“ ქულები

**1.2 · 0:03–0:05 · INSERT, a phone in Nina's hand**
It's Alto's phone (sage-green case). Not a video: the Notes app. Title: *spontaneous things to say to Nina 😎* and under it, *(practised 40x)*. Her thumb starts to scroll.
> **night**: *And this is Alto's phone. In Nina's hand.*
> ეს კი ალტოს ტელეფონია. ნინას ხელში.

**1.3 · 0:05–0:07 · CLOSE-UP on Alto**
Completely frozen, coffee straw at his lips. The counter starts to roll down.
SFX: descending digit blips.
> **night**: *In three seconds, it hits zero.*
> სამ წამში ნულამდე ჩამოვა.

**1.4 · 0:07–0:09 · TITLE CARD**
The neon logo **ENGLISH AFTER DARK** flickers on, then *Ep. 3 · Aura*.
SFX: neon "tzzt". Music: `sting`, then cut.

**1.5 · 0:09–0:10 · TEXT CARD over Alto's building at night**
> **night**: *Three hours earlier.*
> სამი საათით ადრე.

---

## SCENE 2 — Alto's place · 10:04 PM
Mood: the living room at night, one floor lamp, a purple LED strip behind the sofa. A wall clock.
Music: `lofi`.

**2.1 · 0:10–0:12 · WIDE**
Three IDENTICAL sage hoodies laid out side by side on the sofa. Alto stands over them, coffee in hand, like a man choosing a sword. Gio sits in the armchair with his backpack on and a glass of water.
> **gio** (polite, genuinely puzzled): *They are the same hoodie.*
> ეს ერთი და იგივე ჰუდია.

**2.2 · 0:12–0:14 · CLOSE-UP on Alto**
He picks up the middle one, slowly.
> **alto** (dead serious): *This one has more aura.*
> ამას მეტი აურა აქვს.

**2.3 · 0:14–0:17 · INSERT, the wall clock: 10:04 jumps to 10:44**
> **night**: *Alto calls his style effortless. Picking it took forty minutes.*
> ალტო ამბობს, რომ მისი სტილი ძალისხმევას არ ითხოვს. არჩევას ორმოცი წუთი მოუნდა.

**2.4 · 0:17–0:20 · MEDIUM on Gio**
Gio reads from his phone like a news anchor and pushes his glasses up.
> **gio** (very formal): *I did some research. Girls get "the ick" when a man tries too hard.*
> გამოკვლევა ჩავატარე. გოგოებს უცებ გული უცრუვდებათ, როცა ბიჭი ზედმეტად ცდილობს.
Card: **the ick** = უცებ გულის აცრუება

**2.5 · 0:20–0:21 · CLOSE-UP on Alto**
Not even a glance at Gio.
> **alto** (flat): *I never try.*
> მე არასდროს ვცდილობ.

**2.6 · 0:21–0:24 · INSERT, Alto's phone, the Notes app**
The list scrolls past, fast: *1. if she mentions the video → "allegedly" · 2. "khachapuri's on me" · 3. if she likes something → "it's mid" · 4. "it is what it is" · 5. slide her the phone, don't look …* It stops on *14. laugh, but quietly.*
Subtitle under the phone: *სპონტანური ფრაზები ნინასთვის 😎 (ორმოცჯერ გამეორებული)*
> **night** (mock-admiring): *Fourteen spontaneous lines. Practised forty times.*
> თოთხმეტი „სპონტანური“ ფრაზა. ორმოცჯერ გამეორებული.

**2.7 · 0:24–0:26 · MEDIUM on Alto**
Hood up. One earbud in. He points the coffee at Gio.
> **alto**: *Tonight, you're my wingman.*
> ამაღამ ჩემი დამხმარე ხარ.
Card: **wingman** = მეგობარი, რომელიც გაცნობაში გეხმარება

**2.8 · 0:26–0:27 · CLOSE-UP on Gio**
He stands up, proud, like he's been drafted.
> **gio**: *Understood. What are my duties?*
> გასაგებია. რა მოვალეობები მაქვს?

**2.9 · 0:27–0:29 · CLOSE-UP on Alto**
> **alto**: *Sit at the next table. Don't talk.*
> გვერდით მაგიდასთან დაჯექი. არ ილაპარაკო.

---

## SCENE 3 — The date · 24/7 bakery · 12:50 AM
The same set as the hook. Alto's phone lies face down on the table (the running gag from Ep. 2).
Music: `lofi`, with `dream` pads softly under Nina's close-ups.

**3.1 · 0:29–0:31 · WIDE**
Alto and Nina at the tall table. Gio at the next one, sitting stiff, not even pretending to look away. The counter fades in over Alto: **AURA 7,000**.
> **night**: *Gio's job: be a stranger. He's not great at it.*
> გიოს დავალება: უცნობად მოაჩვენოს თავი. კარგად ვერ ახერხებს.

**3.2 · 0:31–0:33 · CLOSE-UP on Nina (her first shot in the series)**
She tucks her hair behind her ear and smiles, a little nervous.
> **nina**: *So… you're the guy from the taxi video?*
> მაშ… შენ ის ბიჭი ხარ, ტაქსის ვიდეოდან?

**3.3 · 0:33–0:34 · CLOSE-UP on Alto**
Slow sip.
> **alto** (unbothered): *Allegedly.*
> ასე ამბობენ.
Counter: **+1,000 → 8,000**. SFX: a soft "ding".

**3.4 · 0:34–0:35 · TWO-SHOT**
Alto nudges the khachapuri toward her with two fingers.
> **alto**: *Khachapuri's on me.*
> ხაჭაპური ჩემზეა.
Counter: **+1,000 → 9,000**. Ding.

**3.5 · 0:35–0:36 · CLOSE-UP on Nina**
A cool little nod.
> **nina**: *Bet.*
> კაი.
Card: **bet** = კაი, შევთანხმდით (ფსონს არ ნიშნავს!)

**3.6 · 0:36–0:38 · CLOSE-UP on Gio at the next table**
Alarmed, in a loud whisper, to nobody:
> **gio**: *What are they betting?*
> რაზე დებენ ფსონს?
He remembers his duties and covers his mouth with his hand. In the background, Alto's eyes slide toward him. Only his eyes.

**3.7 · 0:38–0:40 · CLOSE-UP on Nina**
She looks around: the oven, the bread shelves, the neon.
> **nina**: *Honestly? This place is highkey cute.*
> გულწრფელად? ეს ადგილი ძალიან საყვარელია.
Card: **highkey** = ძალიან, აშკარად (lowkey-ს საპირისპირო)

**3.8 · 0:40–0:41 · CLOSE-UP on Alto**
Line 3 from the list, on autopilot.
> **alto**: *It's mid.*
> საშუალოა.
Card: **mid** = საშუალო, არაფერი განსაკუთრებული
Counter wobbles: **9,000 → 8,800**.

**3.9 · 0:41–0:42 · CLOSE-UP on Nina**
One eyebrow up.
> **nina**: *…You picked it.*
> …შენ აარჩიე.

**3.10 · 0:42–0:43 · CLOSE-UP on Alto**
A slow sip. Line 4.
> **alto**: *It is what it is.*
> რაც არის, არის.
Nina laughs. Counter: **→ 10,000**. The digits glow. Ding, ding.

**3.11 · 0:43–0:44 · CLOSE-UP on Nina**
> **nina**: *Wait, show me the video.*
> მოიცა, ვიდეო მაჩვენე.

**3.12 · 0:44–0:46 · LOW ANGLE, table level**
Without looking, Alto turns his phone over and slides it across the table to her. It stops perfectly in front of her. The coolest move of his life.
SFX: a smooth "shhk".
> **night**: *Ten thousand. Maximum aura.*
> ათი ათასი. მაქსიმალური აურა.

---

## SCENE 4 — The twist

**4.1 · 0:46–0:47 · INSERT, the phone in Nina's hand (the same frame as 1.2)**
Not the video. The Notes app. *spontaneous things to say to Nina 😎 (practised 40x)*.
Music: `scratch`, then `none`. Only the oven crackling.

**4.2 · 0:47–0:49 · CLOSE-UP on Nina**
She reads out loud, slowly, eyebrows rising.
> **nina**: *Number three. "If she likes something, say it's mid."*
> ნომერი სამი. „თუ რამე მოეწონება, უთხარი, რომ საშუალოა.“
Counter rolls: **10,000 → 5,000**.

**4.3 · 0:49–0:50 · CLOSE-UP on Alto (the same frame as 1.3)**
Frozen. The straw is still at his lips.

**4.4 · 0:50–0:52 · CLOSE-UP on Nina**
She looks at the phone, then at Alto, then at the phone.
> **nina**: *Number five. "Slide her the phone. Don't look."*
> ნომერი ხუთი. „ტელეფონი მაგიდაზე გაუსრიალე. არ შეხედო.“
Counter: **→ 1,000**.

**4.5 · 0:52–0:54 · MEDIUM on Gio**
He stands up at the next table, trying to help.
> **gio** (formal, sincere): *In his defence… he practised forty times.*
> მის დასაცავად ვიტყვი… ორმოცჯერ ივარჯიშა.
Counter: **→ 0 → −2,000**. The digits turn red. Music: `sad` (a single low piano note).

**4.6 · 0:54–0:56 · CLOSE-UP on Alto, 2 s of silence**
He sips until the straw slurps on empty ice (the running gag).
> **night**: *One AM. In a bakery. Alto is officially cooked.*
> ღამის პირველი საათი. საცხობი. ალტო ოფიციალურად „გამოცხვა“.
Card: **cooked** = დამთავრდა, საქმე წასულია
Music: `awkward`.

---

## SCENE 5 — Her list

**5.1 · 0:56–0:57 · CLOSE-UP on Nina**
A beat. Then she takes out HER phone and slides it across the table. The same move.
> **nina** (quiet, a little embarrassed): *Okay. Your turn.*
> კარგი. ახლა შენი ჯერია.
Music: `dream`, soft.

**5.2 · 0:57–1:00 · INSERT, Nina's phone (lavender case), her Notes app**
*things to say so Alto thinks I'm chill 🌙 (practised 50x) · 1. say "bet" a lot · 2. act unbothered · 3. don't laugh at the hoodie · 4. DON'T mention the taxi video*
Subtitle under the phone: *რა ვუთხრა, რომ ალტომ მშვიდი ვეგონო 🌙 (ორმოცდაათჯერ გამეორებული) · 1. ბევრი „bet“ · 2. ვითომ არაფერი მაღელვებს · 3. ჰუდიზე არ გაიცინო · 4. ტაქსის ვიდეო არ ახსენო*
> **night**: *Nina's list. Four lines. Practised fifty times.*
> ნინას სია. ოთხი ფრაზა. ორმოცდაათჯერ გამეორებული.

**5.3 · 1:00–1:01 · CLOSE-UP on Alto**
He looks up from the phone at her.
> **alto** (quiet): *…Bet?*
> …კაი?

**5.4 · 1:01–1:02 · CLOSE-UP on Nina**
Trying very hard not to smile.
> **nina**: *Bet.*
> კაი.

**5.5 · 1:02–1:04 · WIDE**
They both burst out laughing. Alto's first real laugh in the series, and it is NOT quiet. The AURA counter spins wildly and then just goes blank: **– – – – –**.
Music: `lofi` comes back, warm.
> **night**: *Line fourteen: "laugh, but quietly." He failed that one too.*
> მეთოთხმეტე ფრაზა: „იცინე, მაგრამ ჩუმად.“ ესეც ჩააგდო.

**5.6 · 1:04–1:06 · TWO-SHOT, Gio leans in from the next table**
> **gio** (politely, very curious): *Excuse me… who won the bet?*
> უკაცრავად… ფსონი ვინ მოიგო?
Alto and Nina look at Gio. Then at each other. Hold.
Music: `button`.

**5.7 · LESSON CARD** (dark background, neon pills pop in one by one)
**SLANG OF THE NIGHT**
- **aura** = ქარიზმა, „მაგრობის“ ქულები
- **the ick** = უცებ გულის აცრუება
- **wingman** = მეგობარი, რომელიც გაცნობაში გეხმარება
- **bet** = კაი, შევთანხმდით
- **highkey** = ძალიან, აშკარად
- **mid** = საშუალო, არაფერი განსაკუთრებული
- **cooked** = დამთავრდა, საქმე წასულია

Tip at the bottom: *Everyone practises. Being real is the best aura.* · ყველა ემზადება. საუკეთესო აურა გულწრფელობაა.

**5.8 · USEFUL PHRASES** (the same card style as Kito)
- *They are the same.* · ეს ერთი და იგივეა.
- *I did some research.* · გამოკვლევა ჩავატარე.
- *It's on me.* · ჩემზეა. (მე ვიხდი)
- *Allegedly.* · ასე ამბობენ.
- *You picked it.* · შენ აარჩიე.
- *In his defence…* · მის დასაცავად…
- *Your turn.* · შენი ჯერია.

---

## Notes for production
- **Comedy:** it comes from the counter and the faces, not from movement. The pauses are 4.3, 4.6 and the final hold in 5.6. Alto's face moves twice in the whole episode: the eyes sliding toward Gio (3.6) and the laugh (5.5).
- **Series arc:** Alto gave a tiny smile at the end of Ep. 1 and Ep. 2. Here he laughs for real for the first time. Keep it short and natural.
- **Running gags:** the coffee slurp, the phone face down, Gio's water glass and backpack, "Nina 🌙". Nina's opening line breaks rule 4 of her own list (the taxi video), so a sharp viewer can catch it on rewatch.
- **Speeds in `lines.json`:** night 0.95 · alto 0.9 (1.0 for "…Bet?") · gio 1.0 · nina 1.0.
- **Trims to reach about 60 s:** cut 2.3 (the clock, −3 s), put 3.1's narrator line over 3.2 (−2 s), and put "Three hours earlier" on the title card instead of 1.5 (−1 s).

## What the engine needs (once, reusable)
1. **A new set, `buildBakery()`:** a 24/7 tone bakery with a clay oven glow, shelves of shoti bread, a counter, two tall tables, a window with the pink "BAKERY 24/7" neon, and the night street outside (reuse `buildStreet({ night: true })` as the view).
2. **Alto's place:** reuse the `buildHome()` living room at night (a floor lamp, a purple LED strip, a wall clock). Prop: three flat copies of Alto's hoodie on the sofa.
3. **The AURA counter:** the flip-digit counter from Ep. 1 with an "AURA" label. It needs negative numbers (red digits) and a blank "– – – – –" state.
4. **Phone UI:** a simple Notes-app screen (title, small grey note, numbered list, fast scroll). Phone cases in sage (Alto) and lavender (Nina).
5. **Toon:** the `nina` look (bangs, moon clip, varsity jacket, rings); a laughing mouth for Alto; Gio covering his mouth; sliding a phone across a table.
6. **Sound:** an aura "ding", descending digit blips, a phone slide "shhk", oven crackle; the empty-ice slurp from Ep. 2.
