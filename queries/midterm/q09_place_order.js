// Operation 1. A customer places a new order: how is it saved so it is never lost?
db.orders.insertOne(
  {
    status: "placed",
    placedAt: new Date(),
    customer: { _id: ObjectId("6aa7af5c4c1e2b7a90d10001"), name: "Aigerim Sadykova", phone: "+77015554216" },
    restaurant: { _id: ObjectId("6a9669e04c1e2b7a90d30001"), name: "Altyn Lagman" },
    deliveryAddress: { street: "Kabanbay Batyr Ave 42", apartment: "87", district: "Yesil" },
    items: [
      { menuItemId: ObjectId("6a9669e04c1e2b7a90d3a001"), name: "Guiru lagman", price: 2400, quantity: 1 }
    ],
    itemsTotal: 2400,
    deliveryFee: 700,
    total: 3100,
    statusHistory: [{ status: "placed", at: new Date() }]
  },
  { writeConcern: { w: "majority" } }
);
printjson(db.orders.find({}, { _id: 0, status: 1, "customer.name": 1, total: 1 }).sort({ placedAt: -1 }).limit(1).toArray());
