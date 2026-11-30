# Architecture
`app/` contains Expo Router routes and screens. `src/domain/` owns measurement rules and privacy. `src/data/` owns SQLite and incremental GPS writes. `src/components/` owns maps and shared controls. A future FastAPI synchronization adapter can consume locally committed activities by ID. Device coordinates remain local unless the athlete explicitly exports. Cloud identity, feeds and hardware integrations belong behind separate adapters.

The background task ingests each GPS batch in a transaction. On a cold UI launch, recovery pauses an unfinished recording at its last reliable location time, then removes any surviving registration. Resuming starts a new segment so the interruption adds no distance.

## Design system
Graphite #0A0A0B canvas, #1C1C1F surfaces, white type and chartreuse #C5FF38 action surfaces with black labels. Light mode uses dark green for accent text. Use platform typography, prominent tabular measurements, 8/16/24 spacing, rounded surfaces, 48-point controls and a single emphasized Record tab. QS route monogram is provisional.
