# Metrics

Hours and AI cost of building Sushi Belt, one row per Claude Code chat, from the first chat of this project. The
table is written by `npm run usage -- --write` (`tools/usage.mjs`; the columns are explained in its header).

How to read it:

- **Cost** is the estimate of the `ccusage` tool from token counts, in US dollars. It is not a bill.
- **Wall time** runs from a chat's first prompt to its last message, so it includes the waits for the user's
  answers and phone tests, and any break inside a chat. The split shows how much was the model, the tools and the
  user.
- **Not counted:** the round that wrote the game brief (done in another project), time spent outside a chat, and
  electricity for the local art generation on the user's PC.
- The last row of a table written during a chat covers that chat only up to the moment of writing.

## Chats

<!-- usage:start -->

| date | chat | ticket | model | $ | turns | calls | avg ctx k | max ctx k | out k | wall min | model/tools/user min |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 2026-11-30 | f30433d3 | setup | opus-5-5 | 0.81 | 2 | 14 | 90 | 98 | 8 | 3 | 2/1/0 |
| 2026-11-30 | 5c7a374b | setup | opus-5-5 | 0.99 | 2 | 15 | 102 | 116 | 11 | 4 | 2/1/1 |
| 2026-11-30 | fa493626 | SB-T01 | haiku-5-5, opus-5-5 | 9.10 | 6 | 112 | 148 | 301 | 150 | 43 | 24/2/18 |
| 2026-11-30 | 2b970476 | SB-T02 | opus-5-5 | 12.18 | 2 | 194 | 143 | 264 | 131 | 39 | 14/18/7 |
| 2026-11-30 | 5bcc9144 | SB-T03 | opus-5-5 | 21.36 | 7 | 294 | 204 | 397 | 199 | 185 | 65/100/21 |
| 2026-11-30 | 17e269e0 | SB-T04 | opus-5-5 | 14.70 | 11 | 152 | 238 | 406 | 169 | 98 | 33/14/52 |
| 2026-11-30 | c16e336d | SB-T05 | sonnet-5-5 | 0.70 | 2 | 11 | 113 | 144 | 19 | 3 | 2/0/1 |
| 2026-11-30 | dd9cd60b | SB-T06 | opus-5-5 | 9.90 | 9 | 107 | 219 | 327 | 156 | 68 | 28/14/25 |

8 chats, $69.76. Wall time 7.4 h: model 2.8 h, tools 2.5 h, user 2.1 h. 6 tickets: median 55 wall minutes, average $11.33 a ticket.
<!-- usage:end -->
