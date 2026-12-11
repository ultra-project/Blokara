---
type: community
members: 6
---

# .restore

**Members:** 6 nodes

## Members
- [[dot-respawn()]] - code - src/player/Player.js
- [[dot-respawnPosition()]] - code - src/player/Player.js
- [[dot-restore()_1]] - code - src/items/Inventory.js
- [[dot-restore()_2]] - code - src/player/Player.js
- [[dot-restore()_3]] - code - src/player/Vitals.js
- [[dot-spawnAt()]] - code - src/player/Player.js

## Live Query (requires Dataview plugin)

```dataview
TABLE source_file, type FROM #community/restore
SORT file.name ASC
```

## Connections to other communities
- 4 edges to [[_COMMUNITY_Player]]
- 4 edges to [[_COMMUNITY_getItem]]
- 2 edges to [[_COMMUNITY_dot-updateActions]]
- 1 edge to [[_COMMUNITY_dot-damage]]
- 1 edge to [[_COMMUNITY_Experience]]
- 1 edge to [[_COMMUNITY_dot-step]]
- 1 edge to [[_COMMUNITY_simulation-hooks.js]]

## Top bridge nodes
- [[dot-restore()_2]] - degree 7, connects to 3 communities
- [[dot-respawnPosition()]] - degree 5, connects to 3 communities
- [[dot-restore()_1]] - degree 4, connects to 2 communities
- [[dot-respawn()]] - degree 4, connects to 2 communities
- [[dot-spawnAt()]] - degree 4, connects to 2 communities