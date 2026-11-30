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

Not generated yet: run `npm run usage -- --write`.

<!-- usage:end -->
