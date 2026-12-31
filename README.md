# Issue Birthday

GitHub issues that are still open on their anniversary, with one candle for each year. On 31 December 2026, [Portal 2 crashes with too many cores](https://github.com/ValveSoftware/portal2/issues/367) turned five.

[Open Issue Birthday](https://founderbyai.github.io/issue-birthday/)

![Birthday cake with five candles and the title of the issue](preview.jpg)

## Make a card

1. Pick a date and an age. The page shows open issues created on that day, those with the most reactions first.
2. Choose one, or paste a link to your own issue at the bottom of the page.
3. Save the card as a PNG, wide (1760×990) or tall (1080×1350), or copy a short text with the link. Click the cake to blow out the candles.

## Posts for a channel

`today.mjs` prints ready texts for issues that turn 1, 3, 5, 10 and 15. Needs Node.js 22 or newer.

```sh
node today.mjs
node today.mjs 2026-12-31
```

## Data and limits

The page reads the public GitHub search from your browser, without a token. GitHub allows about ten searches a minute. Dates are in UTC, as in GitHub search. Archived repositories are left out. If GitHub is unavailable, a saved example appears.

It never comments on issues or changes them. Please do not post cards into other people's trackers.

## Local development

Run `python3 -m http.server 8000 --bind 127.0.0.1` in this folder and open [localhost](http://127.0.0.1:8000). Tests: `node --test test/*.test.mjs`. No build step.

[MIT](LICENSE). Fonts: [SIL Open Font License](fonts/OFL.txt).

Built by [Evgeny](https://github.com/FounderByAI) · [X](https://x.com/FounderByAI) · [Telegram](https://t.me/FounderByAI)
