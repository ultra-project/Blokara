---
type: community
members: 7
---

# .cityColumn

**Members:** 7 nodes

## Members
- [[dot-cityColumn()]] - code - src/world/EliseGenerator.js
- [[dot-plotOf()]] - code - src/world/EliseGenerator.js
- [[districtOf()]] - code - src/world/EliseCity.js
- [[floorDiv()]] - code - src/world/EliseCity.js
- [[isBoulevard()]] - code - src/world/EliseCity.js
- [[plotsOf()]] - code - tests/elise-ville.test.js
- [[streetColumn()]] - code - src/world/EliseCity.js

## Live Query (requires Dataview plugin)

```dataview
TABLE source_file, type FROM #community/cityColumn
SORT file.name ASC
```

## Connections to other communities
- 6 edges to [[_COMMUNITY_EliseCity.js]]
- 5 edges to [[_COMMUNITY_EliseGenerator]]
- 2 edges to [[_COMMUNITY_TerrainGenerator.js]]
- 2 edges to [[_COMMUNITY_EliseGenerator.js]]
- 1 edge to [[_COMMUNITY_dot-landmarkColumn]]
- 1 edge to [[_COMMUNITY_elise-ville.test.js]]

## Top bridge nodes
- [[dot-cityColumn()]] - degree 7, connects to 3 communities
- [[districtOf()]] - degree 5, connects to 3 communities
- [[dot-plotOf()]] - degree 7, connects to 2 communities
- [[streetColumn()]] - degree 5, connects to 2 communities
- [[floorDiv()]] - degree 3, connects to 1 community