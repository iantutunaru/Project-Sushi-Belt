# Research: a game trailer's YouTube description

For SB-T22, 2026-12-03.

Labels: [V] verified in the text read or measured here, [S] search snippet only, [I] inference, [C] sources
conflict, NOT FOUND.
Method: YouTube's help pages were opened in a browser and read in the page's own text on 2026-12-03. The
descriptions of other trailers were read signed out with `python tools/yt_description.py --full <video id>` on the
same day; the tool's check that tells a clickable link from plain text passed on `_4atTIHrmrU` (its link
"clickable") and failed on `qg6dI57UkxM`, our trailer (its link "plain text").

**Done means:** answers, or a labelled gap, for (1) the lines shown before "more", (2) links and whether they can be
clicked, (3) length, (4) chapters, (5) hashtags, (6) what YouTube's search reads, (7) what trailers of comparable
small games write. A further source is read only if it could change a draft.

## 1. The lines shown before "more"

- YouTube splits a description into what viewers see before "Show more" (computer) or "more" (phone) and what
  they see after, and suggests using "the first few lines" to describe the video "because it's what viewers will
  see first". [V] https://support.google.com/youtube/answer/12948449
- How many characters that is: NOT FOUND on the help page. Measured on a watch page, signed out, in a browser
  1,024 px wide (the description box 616 px wide): the closed description held 168 characters in three lines of
  20 px: the first line (67 characters), an empty line, and the first 100 characters of the next paragraph. An
  empty line uses one of the three. [V] https://www.youtube.com/watch?v=NXypG492LJE
- On the phone web page (`m.youtube.com`, 375 px wide) the closed state shows no description text: the channel,
  the likes, the views, the age and "more". [V] https://m.youtube.com/watch?v=NXypG492LJE
- The YouTube app's closed state: not measured (no app here). Known gap.
- [I] So the first line carries what the game is, and the second, with no empty line between, the play link.
- Measured on our trailer after the new description was saved (line one 111 characters, line two 96): in a window
  1,366 px wide (the box 912 px) both lines show whole and the third shown line is the empty one; in a window
  1,024 px wide (the box 616 px) line one wraps after "who", and the play link is on the third line without its
  last two characters ("https://iantutunaru.itch.io/sushi-para", then "more"). 99 characters of line one fit
  the 616 px box. [V] https://www.youtube.com/watch?v=qg6dI57UkxM
- [I] A first line of 99 characters or fewer should leave the whole link on the second shown line at 1,024 px
  as well; not measured.

## 2. Links

- A web address in a long video's description is clickable only when the channel has access to advanced
  features: "To add clickable external links, you must enable your channel's access to advanced features." [V]
  https://support.google.com/youtube/answer/13748639
- The feature table lists "Add clickable links to your long-form video description and posts" with a tick only in
  the column "Verification via channel history OR identity"; custom thumbnails need only the phone number. [V]
  https://support.google.com/youtube/answer/9890437
- Advanced features come from a verified phone number plus one of: enough channel history, a valid ID, a video
  verification; a review of the ID or the video "usually takes 24 hours". They can be lost again by breaking the
  Community Guidelines. [V] https://support.google.com/youtube/answer/9891124
- **Our channel today** (read in YouTube Studio, Settings, Channel, Feature eligibility, 2026-12-03): Standard
  and Intermediate "Enabled"; Advanced "Pending", with the line "Your video verification is in review. This
  usually takes 24 hours." The list of advanced features there names "External links in video descriptions". [V]
- **Our trailer today**: the description's address is plain text for a signed-out viewer (no tap command over
  it in the page's data). [V] `python tools/yt_description.py qg6dI57UkxM`
- Whether a link typed before the verification turns clickable when the access arrives, or the description has to
  be saved again: NOT FOUND. Read back after the review ends.
- YouTube shows a long address cut, as its start and three dots: a clickable one still leads to the whole address
  ("https://store.steampowered.com/app/21..." on `KuToi0omqeE`, with a tap command over it), a plain-text one
  cannot be read whole. [V] After the new description was saved (SB-T22-Q1), read signed out: the play link (40
  characters) is whole and plain text; the repo's address (49 characters) is plain text and shown as
  "https://github.com/iantutunaru/Project-Sus...". [V] `python tools/yt_description.py qg6dI57UkxM`
- [I] So until the review ends a viewer can copy the play link but not the repo's address; the channel's profile
  links carry both and are clickable.
- Links in a Short's description are never clickable. [V] https://support.google.com/youtube/answer/13748639 (our
  trailer is wide, 1280 x 720, and not a Short: `docs/research/trailer.md`)
- Channel profile links are clickable without advanced features. [V] same page. Ours hold the play link and the
  repo (`page/settings.md`, "The YouTube channel").

## 3. Length

- At most 5,000 characters. [V] https://support.google.com/youtube/answer/12948449
- Each video should have its own description, not a copy; the second part "can have other info about your
  channel". [V] same page
- The 11 trailers of section 7: 74 to 1,470 characters, the middle one 354. [V]

## 4. Chapters

- Chapters need a list of timestamps in the description that starts at 00:00, at least three of them in rising
  order, each chapter at least 10 seconds long. [V] https://support.google.com/youtube/answer/9884579
- [I] Our trailer is 24 seconds long (`README.md`), so three chapters of 10 seconds do not fit: no chapters.
- They are an advanced feature as well. [V] https://support.google.com/youtube/answer/9890437
- None of the 11 trailers of section 7 has a timestamp, at a line's start (the tool's count) or inside a line
  (the 11 full texts read). [V]

## 5. Hashtags

- Hashtags can stand in the title and the description; up to three from the description show by the title; each
  links to a results page of other videos with that hashtag. [V]
  https://support.google.com/youtube/answer/6390658
- More than 60 and all are ignored; unrelated ones can get the video removed; "adding ordinary descriptive tags or
  repetitive sentences in the description is (still) prohibited". [V] same page
- None of the 11 trailers of section 7 uses a hashtag. [V]
- [I] A hashtag by the title is a link that leads away from the trailer to other people's videos; with none used
  by comparable trailers there is no reason to add one.

## 6. What YouTube's search reads

- "Search terms are matched with the video and the text in the description"; pick "1-2 main words that describe
  your video and feature them prominently in both your description and title". [V]
  https://support.google.com/youtube/answer/12948449
- Tags "play a minimal role in your video's discovery"; the title, the thumbnail and the description matter
  more; tags help with a name that is often misspelled. [V] https://support.google.com/youtube/answer/146402
- [I] For us the words are the game's name and "sushi" with "puzzle": the title holds "Sushi Parade", so the
  description's first line should hold the name and "puzzle" too.

## 7. Trailers of comparable small games

Eleven trailers on their makers' own channels (ten small studios or solo developers, one small publisher), read on
2026-12-03. [V] for every row, by `tools/yt_description.py`.

| Trailer (video id) | Channel | Characters | Opens with | Links | Then |
|---|---|---|---|---|---|
| inbento, launch (`_4atTIHrmrU`) | Afterburn | 354 | what the game is, in one sentence | 1: the game's page, last line | a second paragraph with a number ("over 120 puzzling recipes") |
| Railbound, launch (`J3HgZHBFvGk`) | Afterburn | 339 | the game's page and "out now on PC, Mac, iOS and Android!" | 1 | what the game is; "over 150 clever puzzles" |
| Sushi For Robots, out now (`KuToi0omqeE`) | Luis Diaz Peralta | 231 | what the game is, in one sentence | 2: Steam, itch.io | nothing |
| Minami Lane (`PqaRsw4DNX8`) | Blibloop & Doot | 401 | what the player does | 4: Steam, three of the makers' own | "Music by Zakku" |
| Unpacking (`pcN_5wJWbYk`) | Witch Beam | 393 | what the game is, in one sentence | 3: Steam, Twitter, mailing list | when it comes out |
| Dorfromantik, early access (`7nrfmZ5CpI4`) | Toukana Interactive | 844 | three shop links | 5 | what the game is; who the studio is |
| A Little to the Left, launch (`NXypG492LJE`) | Secret Mode (publisher) | 1,470 | "available on Steam & Nintendo Switch today!" | 7: two shops, five of the publisher's | the pitch, three bullets, the shops, a block about the publisher |
| LOK Digital, launch (`ofCYQGRWcS4`) | Draknek & Friends | 772 | the website and Steam | 2 | three paragraphs of the store text |
| Patrick's Parabox, wishlist (`3CiR72fQBOY`) | Patrick Traynor | 113 | the Steam page | 2 | nothing |
| Stacklands (`7qpT2xXUaCs`) | Sokpop Collective | 74 | "Buy it on Steam now:" and the link | 1 | nothing |
| Dadish (`_pXhMUz0d_U`) | Thomas K. Young | 94 | "Out now on" and eight platforms | 0 | nothing |

What they share:

- **Short.** Seven of the eleven are under 400 characters. [V]
- **The first line is one of two things:** what the game is (inbento, Sushi For Robots, Minami Lane, Unpacking: 4)
  or where to get it (the other 7). [V]
- **Where to get it is in ten of eleven**, as a full address with a plain label ("More info:", "Steam:", "Buy it
  on Steam now:"). [V]
- **The pitch is one plain sentence:** "X is a [kind of] game where you [do what]" (inbento, Unpacking, Railbound,
  Sushi For Robots, Dorfromantik). The longer ones add one paragraph with a number of levels or puzzles. [V]
- **Who made it** appears in three (Dorfromantik: the studio; Minami Lane: the music; A Little to the Left: a
  block about its publisher). [V]
- **No hashtags, no chapters, no emoji lists** except the two with a shop list (Dorfromantik's hearts, A Little
  to the Left's arrows). [V]
- [I] Our description today (118 characters: the tagline, then "Play free in your browser:" and the link) is as
  short as Stacklands' and has the same two parts; what it lacks next to the others is the plain sentence that
  says what kind of game it is and what the player does, and who made it.

## What follows for the drafts

1. Line one: the name and what the game is, in one sentence (sections 1, 6, 7). [I]
2. Line two, with no empty line before it: the play link with a plain label (sections 1, 2, 7). [I]
3. Then one short paragraph with the numbers, and one on who made it and how, since the trailer's viewers include
   hiring reviewers (section 7; SB-T12-Q17, Q29). [I]
4. No hashtags, no chapters (sections 4, 5). [I]
5. About 600 characters at most (section 3: seven of eleven are under 400, the longest developer's own is 844).
   [I]

## Known gaps

- The YouTube app's closed description: not measured.
- Whether the saved links turn clickable by themselves once advanced features are enabled: read back after the
  review with `python tools/yt_description.py qg6dI57UkxM` (both links should say "clickable"); if they stay
  plain text, save the description again in Studio.
- What YouTube's search shows under a result (how much of the description): not measured; no draft would change,
  since line one already carries the name and the kind of game.
