# Food delivery platform (MongoDB)

Semester project for Advanced Databases (NoSQL), Astana IT University, group SE-2524.

Team: Nurmagambetov Daniyar, Batyrbek Isabek, Bimagambet Miras.

## Repository structure

- `schema/`: collection creation script with `$jsonSchema` + `$expr` validators, indexes, and a validation error test
- `data/`: data generator, generated Extended JSON datasets, loading scripts, and `$lookup` reference check (see [data/README.md](data/README.md))
- `data/samples/`: one sample document per collection, in MongoDB Extended JSON
- `queries/midterm/`: midterm queries (`q01`–`q12`), one file per query
- `app/`: Node.js application script demonstrating database reads and writes
- `docs/a3/`: Assignment 3 ERD and CRD diagrams (PNG and editable draw.io files)
- `docs/midterm/`: midterm report sections

## Tools and versions

Tested with:

- MongoDB Community Server 9.0 (8.x or newer supported, or MongoDB Atlas M0)
- MongoDB Shell (`mongosh`) 2.14.3
- MongoDB Database Tools (`mongoimport`) 100.20.1
- Node.js 26.14.0 (18+ supported)

## Rebuild from an empty database

Run all commands from the repository root.

### 1. Set the connection string

Copy `.env.example` to `.env` (for the Node.js app) and export `MONGODB_URI` in your terminal:

Bash / Git Bash / macOS / Linux:
```bash
export MONGODB_URI="mongodb://127.0.0.1:27017/food_delivery"
```

Windows PowerShell:
```powershell
$env:MONGODB_URI = "mongodb://127.0.0.1:27017/food_delivery"
```

If you are rebuilding on a database that already has old data, drop it first:
```bash
mongosh "$MONGODB_URI" --eval "db.dropDatabase()"
```

### 2. Create collections, validators, and indexes

```bash
mongosh "$MONGODB_URI" --file schema/create_collections.js
```

Verify that invalid documents are rejected by the strict validator:
```bash
mongosh "$MONGODB_URI" --file schema/test_validation_error.js
```

### 3. Load the dataset and verify references

```bash
# Optional: regenerate data/generated/*.json
node data/generate.js

mongoimport --uri "$MONGODB_URI" --collection customers   --file data/generated/customers.json   --maintainInsertionOrder
mongoimport --uri "$MONGODB_URI" --collection restaurants --file data/generated/restaurants.json --maintainInsertionOrder
mongoimport --uri "$MONGODB_URI" --collection orders      --file data/generated/orders.json      --maintainInsertionOrder

mongosh "$MONGODB_URI" --file data/insert_many.js
mongosh "$MONGODB_URI" --file data/check_references.js
```

`data/check_references.js` should print `Broken references: 0`.

*(In PowerShell, replace `"$MONGODB_URI"` with `"$env:MONGODB_URI"`.)*

### 4. Run midterm queries

Each query is stored in `queries/midterm/` and can be executed directly with `mongosh`:

```bash
mongosh "$MONGODB_URI" --file queries/midterm/q05_restaurant_menu.js
mongosh "$MONGODB_URI" --file queries/midterm/q06_search_dish.js
mongosh "$MONGODB_URI" --file queries/midterm/q07_open_restaurants.js
mongosh "$MONGODB_URI" --file queries/midterm/q08_update_menu_price.js
```

### 5. Run the application script

```bash
cd app
npm install
node index.js
```
