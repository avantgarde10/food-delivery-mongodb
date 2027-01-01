// Operation 3. What is the status of my order and where is my courier?
// We take one order that is on the way right now.
const order = db.orders.findOne(
  { status: "on_the_way", placedAt: { $gt: ISODate("2026-12-01T00:00:00Z") } },
  { status: 1, statusHistory: 1, "restaurant.name": 1, courier: 1, items: 1, total: 1 }
);
printjson(order);

// Follow the reference to the courier (a courier may not be assigned yet).
if (order && order.courier) {
  printjson(db.couriers.findOne({ _id: order.courier._id }, { _id: 0, name: 1, lastLocation: 1 }));
}
