# Archived games

Kayli's multiplayer games, taken off kaylieliason.com on 2026-12-05 when the site moved
from Netlify to Cloudflare as a static site (see ~/code/HOSTING-PLAN.md).

- **Bluff It** (`/imposter`) and **Mystery Mansion** (`/mystery`) already live on
  gamenightwith.us (repo `kennyeliason/gamenightwithus`); the old URLs redirect there.
- **Chameleon** (`/party`, `PartyHub.tsx` + `party-room.mjs`) has not been ported yet.
  Port it to gamenightwith.us as a Durable Object room, like bluff and mystery.

The `netlify-functions/` stored rooms in Netlify Blobs and won't run anywhere else as-is.
