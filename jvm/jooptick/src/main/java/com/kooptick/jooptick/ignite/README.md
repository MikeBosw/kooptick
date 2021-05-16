# Caveat Checklist

1. `WithKooptian#updateAttemptState`: inter-service races
2. `WithKooptian#*Attempt*`: intra-Ignite races
3. Is it the frontend or Ignite deleting attempts from the db?
4. Are we handling DB outages? If not with sophistication, at least by shutting down.

## Context

### usages of Ktdb#updateAttemptState

`Ktdb#updateAttemptState` updates the import's state and is run from JooptickIgnite.

We have to be quite confident that it's not running at the same time as JooptickImport.

### `WithKooptian#*Attempt*`: intra-Ignite races 

Never let two threads try to reason about a single attempt at the same time.
