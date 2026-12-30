// q01. Operation 7: update the courier's position.
// Business question: where is the courier right now?
//
// The courier's phone sends points all the time, and they can arrive out of order.
// $or accepts the point only if the courier has no location yet or the stored one is older.
// $ne ignores couriers who are not working. Operators: $ne, $or, $lt, $exists, $set.

const courierId = db.couriers.findOne({ status: "busy" }, { _id: 1 })._id;
const pointTime = new Date();

print("Before:");
printjson(db.couriers.findOne({ _id: courierId }, { name: 1, status: 1, lastLocation: 1 }));

const result = db.couriers.updateOne(
  {
    _id: courierId,
    status: { $ne: "offline" },
    $or: [{ lastLocation: { $exists: false } }, { "lastLocation.updatedAt": { $lt: pointTime } }],
  },
  {
    $set: {
      lastLocation: {
        point: { type: "Point", coordinates: [71.43052, 51.12836] }, // [longitude, latitude]
        updatedAt: pointTime,
      },
    },
  }
);

print(`Matched: ${result.matchedCount}, modified: ${result.modifiedCount}`);
print("After:");
printjson(db.couriers.findOne({ _id: courierId }, { name: 1, status: 1, lastLocation: 1 }));
