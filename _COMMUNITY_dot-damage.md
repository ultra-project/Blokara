---
type: community
members: 12
---

# .damage

**Members:** 12 nodes

## Members
- [[dot-damage()]] - code - src/player/Player.js
- [[dot-die()]] - code - src/player/Player.js
- [[dot-get()_1]] - code - src/items/Inventory.js
- [[dot-giveCreativeStarter()]] - code - src/player/Player.js
- [[dot-onDeath()_1]] - code - src/player/Player.js
- [[dot-onHurt()]] - code - src/player/Player.js
- [[dot-selectedStack()]] - code - src/player/Player.js
- [[dot-takeAll()]] - code - src/items/Inventory.js
- [[dot-updateVitals()]] - code - src/player/Player.js
- [[reduceDamage()]] - code - src/player/armor.js
- [[selectedStack()]] - code - tests/sacs-livres.test.js
- [[shieldBlocks()]] - code - src/player/Player.js

## Live Query (requires Dataview plugin)

```dataview
TABLE source_file, type FROM #community/damage
SORT file.name ASC
```

## Connections to other communities
- 8 edges to [[_COMMUNITY_Player]]
- 7 edges to [[_COMMUNITY_isLiquid]]
- 5 edges to [[_COMMUNITY_Player.js]]
- 3 edges to [[_COMMUNITY_dot-step]]
- 3 edges to [[_COMMUNITY_Vitals]]
- 2 edges to [[_COMMUNITY_getItem]]
- 2 edges to [[_COMMUNITY_blocks.js]]
- 1 edge to [[_COMMUNITY_InventoryScreen.js]]
- 1 edge to [[_COMMUNITY_stations.js]]
- 1 edge to [[_COMMUNITY_BLOCK_DEFS]]

## Top bridge nodes
- [[dot-damage()]] - degree 14, connects to 6 communities
- [[dot-updateVitals()]] - degree 8, connects to 4 communities
- [[dot-get()_1]] - degree 8, connects to 3 communities
- [[dot-die()]] - degree 7, connects to 3 communities
- [[reduceDamage()]] - degree 4, connects to 3 communities