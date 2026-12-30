// Loads couriers and restaurant_daily_stats with insertMany.
// Run from the repository root:  mongosh "$MONGODB_URI" --file data/insert_many.js

const fs = require("fs");

for (const name of ["couriers", "restaurant_daily_stats"]) {
  const docs = fs
    .readFileSync(`data/generated/${name}.json`, "utf8")
    .split("\n")
    .filter((line) => line.trim() !== "")
    .map((line) => EJSON.parse(line, { relaxed: false })); // keeps ObjectId, Date and Long types

  const result = db.getCollection(name).insertMany(docs);
  print(`${name}: inserted ${Object.keys(result.insertedIds).length}`);
}
