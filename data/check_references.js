// Looks for broken references with $lookup. An empty result means that all links are valid.
// Run from the repository root:  mongosh "$MONGODB_URI" --file data/check_references.js

// Counts documents of `from` whose `field` has no matching _id in `to`.
function countBroken(from, field, to, filter = {}) {
  const [result] = db.getCollection(from).aggregate([
    { $match: filter },
    { $lookup: { from: to, localField: field, foreignField: "_id", as: "found" } },
    { $match: { found: { $size: 0 } } },
    { $count: "broken" },
  ]).toArray();
  return result ? result.broken : 0;
}

// menuItemId points into an embedded array, so the item must exist
// in the menu of the same restaurant that the order refers to.
function countBrokenMenuItems() {
  const [result] = db.orders.aggregate([
    { $unwind: "$items" },
    {
      $lookup: {
        from: "restaurants",
        let: { menuItemId: "$items.menuItemId" },
        localField: "restaurant._id",
        foreignField: "_id",
        pipeline: [{ $match: { $expr: { $in: ["$$menuItemId", "$menu._id"] } } }, { $project: { _id: 1 } }],
        as: "found",
      },
    },
    { $match: { found: { $size: 0 } } },
    { $count: "broken" },
  ]).toArray();
  return result ? result.broken : 0;
}

const checks = {
  "orders.customer._id -> customers": countBroken("orders", "customer._id", "customers"),
  "orders.restaurant._id -> restaurants": countBroken("orders", "restaurant._id", "restaurants"),
  // courier is optional: only orders that have one are checked
  "orders.courier._id -> couriers": countBroken("orders", "courier._id", "couriers", { courier: { $exists: true } }),
  "orders.items.menuItemId -> restaurants.menu": countBrokenMenuItems(),
  "restaurant_daily_stats.restaurantId -> restaurants": countBroken("restaurant_daily_stats", "restaurantId", "restaurants"),
};

// Without this check an empty database would also look correct.
const empty = ["customers", "couriers", "restaurants", "orders", "restaurant_daily_stats"].filter(
  (name) => db.getCollection(name).countDocuments() === 0
);
for (const name of empty) print(`EMPTY COLLECTION: ${name}`);

let total = 0;
for (const [link, broken] of Object.entries(checks)) {
  print(`${broken === 0 ? "OK    " : "BROKEN"} ${link}: ${broken}`);
  total += broken;
}
print(`Broken references: ${total}`);
if (total > 0 || empty.length > 0) quit(1);
