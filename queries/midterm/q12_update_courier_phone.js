// Operation 3. A courier changed their phone: customers with active orders must see the new number.
// The courier of one order that is on the way right now.
const courierId = db.orders.findOne({ status: "on_the_way" }).courier._id;
const phone = "+77775550000";

// Step 1: the source of truth.
db.couriers.updateOne({ _id: courierId }, { $set: { phone: phone } });

// Step 2: copies in active orders only. Finished orders keep the historical number.
// If this step fails, rerun the script: both updates are safe to repeat.
db.orders.updateMany(
  { "courier._id": courierId, status: { $not: { $in: ["delivered", "cancelled"] } } },
  { $set: { "courier.phone": phone } }
);
printjson(db.couriers.findOne({ _id: courierId }, { _id: 0, name: 1, phone: 1 }));
printjson(db.orders.find({ "courier._id": courierId, status: "on_the_way" }, { _id: 0, courier: 1 }).toArray());
