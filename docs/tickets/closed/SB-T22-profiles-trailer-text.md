# SB-T22 Public profiles and the trailer's description

**Model:** Opus, high effort. **Size:** 1 chat.
**Depends on:** SB-T12 (the page, the repo, the channel and the itch.io profile public). **Settles:** what a
reviewer finds one click away from the game says the same as the page and the README: the trailer's YouTube
description, the GitHub profile, the LinkedIn profile.

## Goal

Two asks of the user at the end of SB-T12 chat 6 (2026-12-03), pulled into a ticket by SB-T12-Q38: "we also need
to update my GitHub and LinkedIn profiles, right?" and "We also need to research best YouTube video description
practices and update the trailer's description, cause it's very short right now and reads as AI". The assistant
drafts and, on the user's OK for each change, sets the fields in the user's Chrome; it posts and sends nothing.

## Facts this ticket rests on

- The trailer: `https://youtu.be/qg6dI57UkxM`, Public. Its description today: "Serve every order before the sushi
  belt overflows. Play free in your browser: https://iantutunaru.itch.io/sushi-parade" (`page/settings.md`,
  "YouTube").
- Read in YouTube Studio in SB-T12 chat 6, on the video's page: "To make external links clickable, first
  complete a one-time verification." Whether the description's link is clickable for viewers today: not known.
- The channel's About text and links: `page/settings.md`, "The YouTube channel" (SB-T12-Q29).
- The GitHub profile, read on 2026-12-03 (`gh api users/iantutunaru` and its pinned items): the name, a bio, the
  location, hireable; six pinned repos (`Frogxel3D_HTML`, `property-listing-pipeline`, `2D-Space-Shooter`,
  `Mini-Jam-193-Hunters`, `frogxel`, `power-cut`), `Project-Sushi-Belt` not among them; a profile README repo
  `iantutunaru/iantutunaru` exists, its content not read.
- LinkedIn: not looked at; it needs the user's Chrome.
- Wording already decided in SB-T12 (`closed/SB-T12-page-readme.md`): the tagline (Q1), the author line (Q17),
  the channel's About (Q29), the itch.io profile's text (Q31); no contact email on the README, the channel or
  the itch.io profile (Q17, Q29, Q35).
- Chrome: SB-T12's run log, chats 4 to 6 (YouTube Studio: screenshots of the tab time out, read the page by
  script; a React panel takes a select only through the native setter and a change event).
- Texts others read: the `writing-check` skill; no em or en dashes.
- Safety (`AGENTS.md`): the publisher is never named; the reason given is "a portfolio game for a hybrid-casual
  publisher role".

## Done when

1. **Research** in `docs/research/youtube-description.md`: what a game trailer's description should hold (the
   lines shown before "more", links and whether they are clickable, length, chapters, hashtags, what YouTube's
   search reads), from YouTube's own help pages first, then the descriptions of trailers of comparable small
   games; every claim with its source and label. Done means these questions are answered; a further source is
   read only if it could change a draft.
2. **The trailer's description:** two or three drafts from the research, in the user's voice, checked with
   `writing-check` and the humanizer skill; the user picks; set in Studio on the user's OK; read back signed out.
3. **The GitHub profile:** `Project-Sushi-Belt` pinned (which pin gives way is the user's pick), the profile
   README and the bio in line with the page; set on the user's OK; read back signed out.
4. **LinkedIn:** the profile read in the user's Chrome; drafts for the headline, About and a project or featured
   entry with the play link and the trailer; the user picks and OKs each change; set; read back.
5. `page/settings.md` holds every field's new value.
6. **Close** by the ticket rules; SB-T13 ready. The README's ticket count (21) is read again at the stage close.

## The question round covers

- Which description draft.
- Which pinned repo gives way to this one, and what the profile README says first.
- LinkedIn: which sections change, whether a contact route shows there, how the AI workflow is named.

## User steps

- Answer the round; be signed in to YouTube, GitHub and LinkedIn in Chrome.
- A LinkedIn post about the game, if wanted, is the user's to send.

## Decisions

| Id | Decision |
|---|---|
| SB-T22-Q1 | **The trailer's description: draft A, "the game first"** (581 characters; `docs/design/sb-t22-text-drafts.md`): line one says what the game is, line two is the play link with no empty line between (a computer shows three lines before "more", an empty line uses one; measured after the save: both lines whole at a window of 1,366 px, the link short of its last two characters at 1,024 px, where line one wraps), then the numbers, then who made it and how, with the repo link. No hashtags, no chapters (none of 11 comparable trailers uses either; a 24 s video cannot hold three chapters of 10 s); the title stays. Not taken: B, the link first and short (loses the chef's countdown and the first person); C, the maker first (the channel's About already says who). |
| SB-T22-Q2 | **`Project-Sushi-Belt` is pinned first on GitHub and `power-cut` gives way**: the oldest pin (2018), the only one that is not a game, still linked in the profile README and in the LinkedIn education entry. The cost: no Java repo among the pins. |
| SB-T22-Q3 | **The profile README keeps "I make games." first; Sushi Parade is the first item of "Built with an AI coding agent"**, with the play link and the trailer. The bio stays; the empty website field becomes `https://iantutunaru.itch.io`. Not taken: a "Newest" line above the intro (the pin already puts the game on top of the page). |
| SB-T22-Q4 | **LinkedIn: About, Featured, Projects and the Experience entry change; the headline stays** (the same line as the GitHub bio). About's last line goes from "two of the games play in the browser from the Projects below" to "four ... from the Featured links above". No text says the game was made for an application: "Open to work" is set to recruiters only. |
| SB-T22-Q5 | **The AI workflow on LinkedIn: "Claude Code, an AI coding agent" for the code, "image and music models on my own PC" for the art and the music**, as on the itch.io page. As set, the product's name stands in the Projects entry (and in the post's draft); About and the Experience entry keep the wording those texts already had, "an AI coding agent" and "AI models on my own PC" (the drafts the round linked; the fresh read's finding 3). Not taken: no product names; every model by name. |
| SB-T22-Q6 | **LinkedIn's Contact info stays as it is** (the Message button, the GitHub link); no email, as on the README, the channel and the itch.io profile. |
| SB-T22-Q7 | **The assistant sets the picked fields in the user's Chrome** (the description in Studio, the pins and the website field, the LinkedIn sections) **and commits the README change to `iantutunaru/iantutunaru` on `main`** (the user's "yes please", 2026-12-03). The LinkedIn post draft is the user's to send or not. |

## Result

Done on 2026-12-03 in one chat. What a reviewer finds one click from the game now names it:

1. **Research:** `docs/research/youtube-description.md` (six of YouTube's help pages read, the closed description
   measured on a watch page, 11 comparable trailers read signed out with the new `tools/yt_description.py`).
2. **The trailer's description:** draft A (SB-T22-Q1), 581 characters, set in Studio; read back signed out, the
   text as set. Its two links are plain text for now: the channel's advanced features are "Pending" (the user's
   video verification is in review), and the repo's address is shown cut until then.
3. **GitHub:** `Project-Sushi-Belt` pinned first, `power-cut` out; the profile README's new first item
   (`iantutunaru/iantutunaru`, commit `51299d0`); the website field; read back signed out.
4. **LinkedIn:** About, Featured, a Projects entry with the play link and the trailer, the Experience entry; read
   back signed in (LinkedIn answers a signed-out read with its sign-in wall, HTTP 999). "Level Design" is a new
   skill on the profile, added by the Projects entry.
5. **`page/settings.md`** holds every field; the texts in full are in `docs/design/sb-t22-text-drafts.md`.

## Handoff

Open, for SB-T13 (the stage close):

- **The trailer's links.** Once YouTube's review of the video verification ends (Studio, Settings, Channel,
  Feature eligibility: Advanced features "Enabled"), run `python tools/yt_description.py qg6dI57UkxM`. Both
  links should say "clickable". If they stay "plain text", open the video in Studio and save the description
  again, then read it back (`docs/research/youtube-description.md`, "Known gaps").
- **The README's ticket count** says 21; this ticket is the 22nd. Read again at the stage close, with the chats,
  the cost and the hours (`metrics.md`).
- **A LinkedIn post** about the game is drafted at the end of `docs/design/sb-t22-text-drafts.md`; sending it is
  the user's choice.

- **The play link in a narrow window.** In a browser window 1,024 px wide the description's first line (111
  characters) wraps, and the play link is shown without its last two characters before "more"; at 1,366 px it
  is whole. 99 characters of line one fit the narrow box, so a shorter first line should leave the link whole
  there too (not measured), for example "Sushi Parade is a one-tap puzzle on a sushi belt.
  Tap a plate and it flies to whoever ordered it." (97 characters). It changes the
  text the user picked (SB-T22-Q1), so it is the user's call; recommended, since the link is why the line is there.

**Start line:** **Model:** Opus, high effort.
`Read docs/tickets/closed/SB-T13-stage-close.md and do it.` (the path since SB-T13 closed)

## Run log

### Chat 1 (2026-12-03, Fable at high effort, the user's choice at the start; the header names Opus)

- **Facts checked before the round:** the six pins, the bio, the location and hireable as the ticket says
  (`gh api`); the profile README read (it did not name Sushi Parade); the trailer's description as in
  `page/settings.md`. New: the description's link is plain text for a signed-out viewer; Studio shows Advanced
  features "Pending" with a video verification in review.
- **Research:** YouTube's help pages read in the browser pane (descriptions, links, feature access, getting
  access, chapters, hashtags, tags). The closed description measured on `NXypG492LJE`: 168 characters in three
  lines at a 616 px box; no description text on the phone web page. Eleven trailers read with
  `tools/yt_description.py` (74 to 1,470 characters, the middle one 354; no hashtags, no timestamps).
- **The tool's checks:** a clickable link and a plain one told apart (`_4atTIHrmrU` "clickable", `qg6dI57UkxM`
  "plain text"); a cut address (`KuToi0omqeE` "clickable, shown cut", our repo link "plain text, shown cut");
  exit 1 on a video that does not exist, on an argument that is no video id and at `SB_LIMIT_S=0`; exit 2 with
  no arguments.
- **Drafts:** three descriptions, the README item, the LinkedIn texts; `check_text` 0 issues, the audit Flesch 66,
  no sentence over 25 words after two were split; read against the humanizer's patterns.
- **The round:** one, seven questions, all answered as recommended (Q1 to Q7).
- **Set:** the description by script in Studio's text box, saved ("Changes saved", 581/5000). The README through
  `gh api` (one commit). The website field in GitHub's settings page (`gh` lacks the `user` scope). The pins in
  the "Customize your pins" dialog, then two drags to bring the new pin to the first place. LinkedIn: About and
  the Experience entry by selecting the old words in the editor and inserting the new ones; the Projects entry
  and the Featured link through their forms.
- **Gotchas for a later chat:** LinkedIn's form fields drop letters from typed text (a name came out "gam)", a
  description lost 16 letters): set the value whole and compare it with the text wanted before saving. Its
  "Add media" dialog fails to load a link's preview on the first "Add" and loads it on "Try again". Studio's
  description box takes a whole text by `insertText` on the selected content.
- **Read back:** the description and the GitHub profile signed out (the pins' order, the README item, the
  website, the bio); LinkedIn signed in, section by section.
- **Checks at the last code commit:** `npm test` 137 passed, `npm run typecheck` clean, `check_text` 0 issues on
  `page/settings.md`, the research file and the drafts.
- **The fresh read** (checker, 61.6k tokens, after the last work commit): 14 findings; 11 true and fixed, 1 true
  and passed on, 2 dropped.
  - Fixed in the texts: (1) the claim that a computer shows the play link before "more" was an inference, now
    measured (whole at 1,366 px, two characters short at 1,024 px) and corrected in `page/settings.md`, the
    research and Q1; (2) the drafts and `page/settings.md` now give the same "Associated with" and media titles;
    (3) Q5 now says where the product's name stands; (13) "who made it" is in three trailers; (14) LinkedIn's
    About: "That is also how I made" pointed at the art models, so the user's own sentence "That is how I made
    an endless runner [...]" was put back before the new part and saved again ("Your save was successful").
  - Fixed in `tools/yt_description.py`: (4) `--full` works anywhere among the arguments (`<id> --full` prints
    the text); (5) each address is looked for after the one before it, a whole address only where it ends; (6)
    punctuation after an address is dropped; (7) "#1" and an address's "#about" are no hashtags; (9) the
    description is read from `videoSecondaryInfoRenderer` (one description object on a watch page: counted on
    two); (10) the 240 s limit is looked at after every piece of an answer (`SB_LIMIT_S=0.3`: "stopped at the 0.3
    s limit while reading an answer", exit 1); (11, 12) the docstring and the README line give every exit code and
    the third result (`SB_LIMIT_S=abc`: exit 2).
  - Passed on: (1) a shorter first line would show the whole link at 1,024 px; it changes the picked text, so it
    is in the hand-over.
  - Dropped: (8) the timestamps: the 11 full texts were read in this chat and hold none inside a line either,
    now said in the research; a time of day at a line's start would be counted, which the tool's label says.
    The find_key order of (9) changed no result.
  - Not shown to fail: finding 5's case (one address twice in a description; no such video at hand), and a
    search that finds nothing (YouTube gave 3 videos for nonsense words).
- **Peak context:** about 350k tokens (the size hook said 330k at the commit before the fresh read and 340k at its
  report).
- **The close's checks:** handoff-size 1,465 of 6,000; check_text 0 issues on the drafts, `page/settings.md`, the
  research, this ticket and the index (its one find, the fail case: the two hyphens of an npm command on line 35
  of `tools/README.md`, a line this ticket did not touch); readme_links 29 links, 0 missing; the trailer read
  again signed out after the tool's fixes: 581 characters, both links plain text, the repo's shown cut.
