// q08. Operation 9: change the price of a menu item.
// Business question: how does a restaurant update the price of a dish without affecting past orders?
//
// Filters by restaurant _id and embedded menu._id, then updates the matched item with $set.
// Uses Int32() so the updated price keeps the BSON int type required by the strict validator.

const restaurantId = ObjectId("6a9669e04c1e2b7a90d30001"); // Altyn Lagman
const menuItemId = ObjectId("6a9669e04c1e2b7a90d3a001");   // Guiru lagman
const newPrice = Int32(2600);

print("Before:");
printjson(
  db.restaurants.findOne(
    { _id: restaurantId, "menu._id": menuItemId },
    { _id: 0, name: 1, "menu.$": 1 }
  )
);

const res = db.restaurants.updateOne(
  { _id: restaurantId, "menu._id": menuItemId },
  { $set: { "menu.$.price": newPrice } }
);

print(`Matched: ${res.matchedCount}, modified: ${res.modifiedCount}`);
print("After:");
printjson(
  db.restaurants.findOne(
    { _id: restaurantId, "menu._id": menuItemId },
    { _id: 0, name: 1, "menu.$": 1 }
  )
);
