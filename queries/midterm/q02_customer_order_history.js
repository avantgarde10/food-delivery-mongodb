// q02. Operation 8: order history of one customer.
// Business question: what are the customer's 10 most recent orders?
//
// The filter uses a field of the embedded document (customer._id). No join is needed:
// the restaurant name is already copied into the order. Uses projection, sort and limit.

const customerId = ObjectId("6aa7af5c4c1e2b7a90d10001"); // Aigerim Sadykova

const orders = db.orders
  .find(
    { "customer._id": customerId },
    { _id: 0, placedAt: 1, status: 1, "restaurant.name": 1, "items.name": 1, "items.quantity": 1, total: 1 }
  )
  .sort({ placedAt: -1 })
  .limit(10)
  .toArray();

printjson(orders);
