# English After Dark — Ep. 1 "Kind Regards" (prompt for review)

Series for 18–25. Real slang and informal English, late-night city vibe. Same engine and toon style as Kito, but the sets are at night with neon accents.

## New recurring characters

**alto** (main character)
- Look: about 22. Washed sage-green hoodie with the hood UP, white drawstrings, short dark fringe showing under the hood, light stubble, half-closed calm eyes, thin silver chain, one white earbud. Always holding an iced coffee (recurring prop). Default pose: one hand in the hoodie pocket.
- Voice: Kokoro `am_onyx`, speed 0.92 (deep, slow, unbothered)
- Personality: low-key, confident, says little and means it. Dry humour, never raises his voice. His flaw: his "effortless cool" takes a lot of effort, and it backfires.
- Catchphrases: "Say less." / "It is what it is."

**gio** (sidekick, the learner's mirror)
- Look: Georgian, 21. Neat side part, round glasses, button-up shirt tucked in, small backpack.
- Voice: `bm_lewis`, speed 1.0
- Personality: polite, over-formal textbook English, takes slang literally. Sweet, and accidentally wins.

**mia** (guest)
- Look: long wavy hair, cropped jacket, hoop earrings. Voice: `af_bella`, speed 1.05.

**night** (series narrator, replaces `narr` in this series)
- Voice: `af_nicole`, speed 0.95 (soft, close, late-night)

**Nina** appears only in texts (contact name "Nina 🌙"). She is a recurring crush for later episodes.

## Engine additions (added once in `engine/toon.js`, usable by every series)
- `hood: 'up'`, `top: 'hoodie'` plus drawstrings, `chain`, `earbud`, `glasses: 'round'`, `top: 'shirt'`, `hair: 'long'`, `hoops`
- Prop: iced-coffee cup
- Sets: `buildStreet({ night: true })` (bench, street lamps, neon sign), and a new `buildPartyKitchen()` (fairy lights, fridge, red cups, speaker)
- Phone UI: chat bubbles, a "typing…" state, a send button
- **Slang card**: a small neon pill pops up next to the caption showing the slang word with its Georgian meaning
- Music: a new `lofi` theme as the series theme (in place of `bright`). The other cues stay as in Kito.

## Script (~55 s) — short version; the detailed shot-by-shot version is in `SCRIPT.md`

| # | Shot | Line | Music / card |
|---|------|------|--------------|
| 1 | HOOK. Night street, 2:14 AM. Alto on a bench, face lit by his phone. Close-up on the phone: he is typing *"Good evening, Nina. Kind regards, Alto."*, thumb hovering over Send | **night:** Alto never double-texts. Alto never uses full sentences. | lofi, low |
| 2 | Slow push in on Alto's still face | **night:** So why is he typing "kind regards"… at two in the morning? | |
| 3 | Neon title flicker: ENGLISH AFTER DARK · Ep. 1 Kind Regards | **night:** Three hours earlier. | sting |
| 4 | Party kitchen. Gio stands stiffly by the fridge holding a glass of water. Mia walks up | **mia:** Hey. Love the fit. | lofi |
| 5 | Gio, sincere | **gio:** Thank you. It fits me very well. It is size medium. | |
| 6 | 1.5 s pause. Mia blinks | **mia:** …Okay. Cool. *(leaves)* | awkward |
| 7 | Alto slides into frame, sips his coffee | **alto:** Bro. "Fit" means outfit. | card: **fit** = ჩაცმულობა |
| 8 | Gio, confused | **gio:** Then why didn't she say outfit? | |
| 9 | Alto, flat | **alto:** Nobody says outfit. | |
| 10 | Two-shot | **night:** Alto has one rule: fewer words, more confidence. | |
| 11 | Alto | **alto:** Just text her. Keep it lowkey. | card: **lowkey** = ცოტათი, ზედმეტი ხმაურის გარეშე |
| 12 | Close-up on Gio's phone: *"Good evening, Mia. It was a pleasure to meet you. Kind regards, Giorgi."* | **alto:** Delete "kind regards". It's giving… bank email. | card: **it's giving** = …-ის ვაიბი აქვს |
| 13 | Gio | **gio:** But it is polite. *(taps Send)* | |
| 14 | Alto takes out his phone | **alto:** Watch and learn. | dream |
| 15 | Close-up on Alto's phone: to "Nina 🌙": *wyd*. Sent | **night:** Three letters. No capitals. No punctuation. Pure confidence. | card: **wyd** = რას შვრები? |
| 16 | Gio's phone buzzes. Mia: *"omg 'kind regards' 😭 that's actually so cute. coffee tomorrow?"* | **gio:** She said yes. To the bank email. | |
| 17 | Alto, a tiny crack in the cool | **alto:** …No cap? | card: **no cap** = მართლა, ტყუილის გარეშე |
| 18 | Alto's phone buzzes. Close-up: Nina: *"sorry, who is this?"* | — | scratch → none |
| 19 | Silence, 2 s. Alto sips his coffee. Gio leans in to read the screen | **gio:** Maybe… try "kind regards"? | sad |
| 20 | Alto slowly turns his head to Gio. No answer | — | awkward |
| 21 | Back to the bench, 2:14 AM. He taps Send | **night:** And that's how Alto, the king of lowkey, sent his first email. By text. | |
| 22 | Buzz. Nina: *"lol ok. hi Alto 😂 wyd tmrw?"* Alto gives a tiny smile | **alto:** Say less. | button. card: **say less** = გასაგებია, მეტი არაფერი თქვა |
| 23 | Lesson card | "Slang of the night": fit · lowkey · it's giving · wyd · no cap · say less, each with its Georgian meaning. Tip: *სლენგი მაგარია, მაგრამ ზოგჯერ თავაზიანი ინგლისური უფრო მუშაობს.* | |

## Style
Same as Kito ("The Raise"): crisp look, `autoFit`, captions in 1–2 word chunks with the full Georgian sentence underneath, comedy from pauses and reactions with no slapstick. The difference is the palette: night blues and purples, neon pink and lime accents, Alto's sage hoodie as the series' signature colour.
