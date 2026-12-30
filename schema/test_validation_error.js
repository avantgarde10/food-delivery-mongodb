// Demonstrates that the orders validator rejects an invalid document.
// Here total (9999) does not equal itemsTotal (2400) + deliveryFee (700).
// Run:
//   mongosh "$MONGODB_URI" --file schema/test_validation_error.js

try {
  db.orders.insertOne({
    status: "placed",
    placedAt: new Date(),
    customer: {
      _id: ObjectId("6aa7af5c4c1e2b7a90d10001"),
      name: "Aigerim Sadykova",
      phone: "+77015554216",
    },
    restaurant: {
      _id: ObjectId("6a9669e04c1e2b7a90d30001"),
      name: "Altyn Lagman",
    },
    deliveryAddress: {
      street: "Kabanbay Batyr Ave 42",
      apartment: "87",
      district: "Yesil",
    },
    items: [
      {
        menuItemId: ObjectId("6a9669e04c1e2b7a90d3a001"),
        name: "Guiru lagman",
        price: Int32(2400),
        quantity: Int32(1),
      },
    ],
    itemsTotal: Int32(2400),
    deliveryFee: Int32(700),
    total: Int32(9999), // invalid: expected 2400 + 700 = 3100
    statusHistory: [{ status: "placed", at: new Date() }],
  });
  print("ERROR: invalid document was unexpectedly accepted.");
} catch (err) {
  print("Rejected as expected!");
  print(`Code: ${err.code} (${err.codeName})`);
  print(`Message: ${err.message}`);
  if (err.errInfo) {
    printjson(err.errInfo);
  }
}
