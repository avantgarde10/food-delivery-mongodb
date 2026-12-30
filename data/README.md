# Data

| File | Purpose |
|---|---|
| `generate.js` | Generates all collections into `generated/` |
| `dictionaries.js` | Names, streets, dishes and restaurants used by the generator |
| `generated/*.json` | The result: Extended JSON, one document per line |
| `insert_many.js` | Loads `couriers` and `restaurant_daily_stats` with `insertMany` |
| `check_references.js` | Looks for broken references with `$lookup` |

Requirements: MongoDB 8.x or newer, `mongosh`, MongoDB Database Tools (`mongoimport`), Node.js 18+ (only for the generator, no packages needed).

## Loading into an empty database

Run everything from the repository root. The collections with validators must already be created by `schema/create_collections.js`.

Set the connection string:

```bash
export MONGODB_URI="mongodb://127.0.0.1:27017/food_delivery"      # macOS, Linux, Git Bash
```

```powershell
$env:MONGODB_URI = "mongodb://127.0.0.1:27017/food_delivery"      # Windows PowerShell
```

In PowerShell, write `$env:MONGODB_URI` instead of `$MONGODB_URI` in the commands below.

```bash
# optional: the generated files are already in the repository
node data/generate.js

mongoimport --uri "$MONGODB_URI" --collection customers   --file data/generated/customers.json   --maintainInsertionOrder
mongoimport --uri "$MONGODB_URI" --collection restaurants --file data/generated/restaurants.json --maintainInsertionOrder
mongoimport --uri "$MONGODB_URI" --collection orders      --file data/generated/orders.json      --maintainInsertionOrder

mongosh "$MONGODB_URI" --file data/insert_many.js
mongosh "$MONGODB_URI" --file data/check_references.js
```

`--maintainInsertionOrder` makes `mongoimport` stop at the first rejected document. The last command must print `Broken references: 0`.
