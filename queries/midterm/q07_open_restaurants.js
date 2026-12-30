// q07. Operation 6: find open restaurants by district and cuisine.
// Business question: which restaurants in Yesil or Nura are currently open and serve Central Asian or Uyghur food?
//
// Uses the compound index { district: 1, cuisines: 1 } with $and and $in.

const results = db.restaurants
  .find(
    {
      $and: [
        { district: { $in: ["Yesil", "Nura"] } },
        { cuisines: { $in: ["Central Asian", "Uyghur"] } },
        { isOpen: true },
      ],
    },
    { _id: 0, name: 1, district: 1, cuisines: 1, address: 1 }
  )
  .sort({ name: 1 })
  .toArray();

printjson(results);
