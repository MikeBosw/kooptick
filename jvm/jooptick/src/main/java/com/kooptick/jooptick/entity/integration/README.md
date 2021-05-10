There is some confusion in the taxonomy of these entities due to a big design change.

1. `ImportAttempt` is represented in the database by a table named `import_refresh_request`.

2. `ImportSpecAndState` is represented in the database by a table named `import_request`.

3. There can be multiple `ImportAttempt` instances for a single `ImportSpecAndState`, which can be 
   especially confusing because as of this writing they have some similar fields, such as an 
   `ImportSuccess` field. 

