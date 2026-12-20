# Boost-X Daily 20261220

Entry for the make.fun Boost-X daily bounty (20261220). This repository
holds the validator (`main.ts`) and the post records (`POSTS.json`,
`POST_TEXTS.md`) for the four X posts submitted for this bounty.

Bounty page: https://make.fun/bounty/boost-x-daily-20261220-2000

[![make.fun bounty](https://make.fun/badge/boost-x-daily-20261220-2000.svg)](https://make.fun/bounty/boost-x-daily-20261220-2000)
[![rank](https://make.fun/badge/boost-x-daily-20261220-2000/arifegy/boost-x-daily-20261220-2000-makefun/rank.svg)](https://make.fun/bounty/boost-x-daily-20261220-2000)
[![reward](https://make.fun/badge/boost-x-daily-20261220-2000/arifegy/boost-x-daily-20261220-2000-makefun/reward.svg)](https://make.fun/bounty/boost-x-daily-20261220-2000)

Plain link: https://make.fun/bounty/boost-x-daily-20261220-2000

## Validate

```sh
node main.ts
```

The validator checks that `POSTS.json` lists exactly four distinct
`https://x.com/Arifegy2/status/<id>` URLs and that `POST_TEXTS.md`
carries the play code, `make.fun`, and `@makefunai` in each of the four
drafted texts, each aimed at a pool post above the floor. It prints an
`OK` line and exits 0 when everything passes, or `FAIL: <reason>` and
exits 1 otherwise. When `MAKEFUN_OUTPUT_DIR` is set it also copies
`POSTS.json` there.

## Pool posts quoted

- https://x.com/makefunai/status/2134561356611563936
- https://x.com/makefunai/status/2134561673784774671
- https://x.com/makefunai/status/2134494021510918246
- https://x.com/makefunai/status/2134494354144416125

Floor post: https://x.com/makefunai/status/2130763312912814529
