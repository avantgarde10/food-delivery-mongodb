// q03. Operation 10: revenue for a month.
// Business question: how much did each restaurant earn in November 2026?
//
// Reads the small restaurant_daily_stats collection instead of all orders.
// "day" is a YYYY-MM-DD string, so string order is the same as date order.
// Operators: $gte, $lte (both ends of the month are included).

const firstDay = "2026-11-01";
const lastDay = "2026-11-30";

const report = db.restaurant_daily_stats
  .aggregate([
    { $match: { day: { $gte: firstDay, $lte: lastDay } } },
    { $group: { _id: "$restaurantId", ordersDelivered: { $sum: "$ordersDelivered" }, revenue: { $sum: "$revenue" } } },
    { $lookup: { from: "restaurants", localField: "_id", foreignField: "_id", as: "restaurant" } },
    { $project: { _id: 0, restaurant: { $first: "$restaurant.name" }, ordersDelivered: 1, revenue: 1 } },
    { $sort: { revenue: -1, restaurant: 1 } },
  ])
  .toArray();

for (const row of report) print(`${row.restaurant.padEnd(20)} orders: ${String(row.ordersDelivered).padStart(3)}   revenue: ${row.revenue} KZT`);
print(`Total revenue: ${report.reduce((sum, row) => sum + Number(row.revenue), 0)} KZT`);
