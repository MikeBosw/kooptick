There is some confusion in the taxonomy of these entities due to a big design change.

1. `ImpAttempt` is represented in the database by a table named `import_refresh_request`.

2. `ImpSpecAndState` is represented in the database by a table named `import_request`.

3. There can be multiple `ImpAttempt` instances for a single `ImpSpecAndState`, which can be 
   especially confusing because as of this writing they have some similar fields, such as an 
   `ImpSuccess` field. 

