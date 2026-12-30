// q05. Operation 2: open a restaurant page with its full menu.
// Business question: what dishes, categories, prices, and availability does this restaurant have?
//
// Single read by _id using projection to return only the fields needed on the restaurant page.

const restaurantId = ObjectId("6a9669e04c1e2b7a90d30001"); // Altyn Lagman

const restaurant = db.restaurants.findOne(
  { _id: restaurantId },
  { _id: 0, name: 1, district: 1, isOpen: 1, menu: 1 }
);

printjson(restaurant);
