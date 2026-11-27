# DealHound — Black Friday Deal Finder

[![Black Friday Deal Finder](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/c/black-friday-deal-finder-01)
[![Rank](https://make.fun/badge/black-friday-deal-finder-01/Hellboys87/black-friday-deal-finder/rank.svg)](https://make.fun/c/black-friday-deal-finder-01/leaderboard)
[![Reward](https://make.fun/badge/black-friday-deal-finder-01/Hellboys87/black-friday-deal-finder/reward.svg)](https://make.fun/c/black-friday-deal-finder-01/leaderboard)

Built with [make.fun](https://make.fun/r/9xcq3bkm) — join with referral code `9xcq3bkm`.

A static, no-network deal finder for Black Friday and Cyber Monday 2026: 36 real
deals, each checked live on 27 November 2026 and labelled with an honest verdict —
NEW LOW, STRONG, or ROUTINE — plus the evidence behind it. Search, filter by
category, store, discount and verdict, sort by biggest discount or biggest saving,
and compare the same product across stores.

## Run it

```sh
python3 -m http.server 8080 --directory app
# open http://localhost:8080
```

No build step, no network requests at runtime. Just static files under `app/`.
