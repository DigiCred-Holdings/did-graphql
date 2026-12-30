---
'@digicredholdingsinc/did-graphql-server': patch
---

CASE client: `getCFDocument` and `getCFItem` now read the object itself, which is what the 1EdTech CASE binding returns and what go-case sends from its CASE spec fix. The older `{ "CFDocument": ... }` and `{ "CFItem": ... }` wrappers still work, so this is safe to roll out before or after go-case. Before this, `case.cfDocument`, `case.cfItem` and association items not in a cached package came back null against the new go-case.
