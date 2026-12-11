---
type: community
members: 4
---

# .serialize

**Members:** 4 nodes

## Members
- [[dot-serialize()_1]] - code - src/gameplay/xp.js
- [[dot-serialize()_2]] - code - src/items/Inventory.js
- [[dot-serialize()_3]] - code - src/player/Player.js
- [[dot-serialize()_4]] - code - src/player/Vitals.js

## Live Query (requires Dataview plugin)

```dataview
TABLE source_file, type FROM #community/serialize
SORT file.name ASC
```

## Connections to other communities
- 1 edge to [[_COMMUNITY_Player]]
- 1 edge to [[_COMMUNITY_Inventory]]
- 1 edge to [[_COMMUNITY_Vitals]]
- 1 edge to [[_COMMUNITY_Experience]]

## Top bridge nodes
- [[dot-serialize()_3]] - degree 4, connects to 1 community
- [[dot-serialize()_1]] - degree 2, connects to 1 community
- [[dot-serialize()_2]] - degree 2, connects to 1 community
- [[dot-serialize()_4]] - degree 2, connects to 1 community