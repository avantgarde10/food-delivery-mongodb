// Operation 4. The courier delivered the order: change its status and add it to today's revenue.
const current = db.orders.findOne({ status: "on_the_way", $nor: [{ courier: { $exists: false } }, { total: 0 }] }, { _id: 1 });
const id = current?._id;
const now = new Date();

// The status filter prevents delivering (and counting) the same order twice.
const order = db.orders.findOneAndUpdate(
  { _id: id, status: "on_the_way" },
  { $set: { status: "delivered" }, $push: { statusHistory: { status: "delivered", at: now } } },
  { returnDocument: "after", writeConcern: { w: "majority" } }
);

if (order) {
  // Astana is UTC+5: the day is the local date of delivery.
  const day = new Date(order.placedAt.getTime() + 5 * 60 * 60 * 1000).toISOString().slice(0, 10);
  db.restaurant_daily_stats.updateOne(
    { restaurantId: order.restaurant._id, day: day },
    { $inc: { ordersDelivered: 1, revenue: NumberLong(String(order.total)) } },
    { upsert: true }
  );
  print("Delivered, stats updated for " + day);
} else {
  print("Order is not on the way: nothing changed");
}
