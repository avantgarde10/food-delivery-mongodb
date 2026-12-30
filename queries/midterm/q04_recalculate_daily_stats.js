// q04. Operation 10: recalculate the statistics of one day from the orders.
// Business question: how many orders did each restaurant deliver that day and what did it earn?
//
// An order belongs to the day on which it was placed, Astana time (UTC+5).
// Revenue is the sum of "total" of delivered orders. Operators: $gte, $lt, deleteMany, insertMany.
//
// The script can be run again safely: old rows of the day are deleted first. If insertMany
// fails after deleteMany, the day stays empty until the next run; orders are never changed.

const day = "2026-12-19";
const from = new Date(`${day}T00:00:00+05:00`);
const to = new Date(from.getTime() + 24 * 60 * 60 * 1000);

const showDay = () => printjson(db.restaurant_daily_stats.find({ day }, { _id: 0 }).sort({ restaurantId: 1 }).toArray());

print("Before:");
showDay();

// 1. Calculate first, so that nothing is deleted if this step fails.
const rows = db.orders
  .aggregate([
    { $match: { status: "delivered", placedAt: { $gte: from, $lt: to } } },
    { $group: { _id: "$restaurant._id", ordersDelivered: { $sum: 1 }, revenue: { $sum: "$total" } } },
    { $project: { _id: 0, restaurantId: "$_id", day: { $literal: day }, ordersDelivered: 1, revenue: { $toLong: "$revenue" } } },
  ])
  .toArray();

// 2. Replace the rows of this day.
const deleted = db.restaurant_daily_stats.deleteMany({ day }).deletedCount;
const inserted = rows.length === 0 ? 0 : Object.keys(db.restaurant_daily_stats.insertMany(rows).insertedIds).length;

print(`Deleted: ${deleted}, inserted: ${inserted}`);
print("After:");
showDay();
