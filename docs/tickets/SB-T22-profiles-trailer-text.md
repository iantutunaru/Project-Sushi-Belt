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
| SB-T22-Q1 | **The trailer's description: draft A, "the game first"** (581 characters; `docs/design/sb-t22-text-drafts.md`): line one says what the game is, line two is the play link with no empty line between (a computer shows three lines before "more", an empty line uses one), then the numbers, then who made it and how, with the repo link. No hashtags, no chapters (none of 11 comparable trailers uses either; a 24 s video cannot hold three chapters of 10 s); the title stays. Not taken: B, the link first and short (loses the chef's countdown and the first person); C, the maker first (the channel's About already says who). |
| SB-T22-Q2 | **`Project-Sushi-Belt` is pinned first on GitHub and `power-cut` gives way**: the oldest pin (2018), the only one that is not a game, still linked in the profile README and in the LinkedIn education entry. The cost: no Java repo among the pins. |
| SB-T22-Q3 | **The profile README keeps "I make games." first; Sushi Parade is the first item of "Built with an AI coding agent"**, with the play link and the trailer. The bio stays; the empty website field becomes `https://iantutunaru.itch.io`. Not taken: a "Newest" line above the intro (the pin already puts the game on top of the page). |
| SB-T22-Q4 | **LinkedIn: About, Featured, Projects and the Experience entry change; the headline stays** (the same line as the GitHub bio). About's last line goes from "two of the games play in the browser from the Projects below" to "four ... from the Featured links above". No text says the game was made for an application: "Open to work" is set to recruiters only. |
| SB-T22-Q5 | **The AI workflow on LinkedIn: "Claude Code, an AI coding agent" for the code, "image and music models on my own PC" for the art and the music**, as on the itch.io page. Not taken: no product names; every model by name. |
| SB-T22-Q6 | **LinkedIn's Contact info stays as it is** (the Message button, the GitHub link); no email, as on the README, the channel and the itch.io profile. |
| SB-T22-Q7 | **The assistant sets the picked fields in the user's Chrome** (the description in Studio, the pins and the website field, the LinkedIn sections) **and commits the README change to `iantutunaru/iantutunaru` on `main`** (the user's "yes please", 2026-12-03). The LinkedIn post draft is the user's to send or not. |

## Handoff

None yet.

**Start line:** **Model:** Opus, high effort.
`Read docs/tickets/SB-T22-profiles-trailer-text.md and do it.`

## Run log
