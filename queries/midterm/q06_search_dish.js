// q06. Operation 5: search for a dish across all open restaurants.
// Business question: which open restaurants currently serve "lagman" and at what price?
//
// Uses the text index on menu.name to narrow down candidate restaurants,
// then filters the embedded menu array to return only available matching dishes.

const searchTerm = "lagman";

const matches = db.restaurants
  .aggregate([
    { $match: { $text: { $search: searchTerm }, isOpen: true } },
    {
      $project: {
        _id: 0,
        name: 1,
        district: 1,
        dishes: {
          $filter: {
            input: "$menu",
            as: "m",
            cond: {
              $and: [
                "$$m.available",
                { $regexMatch: { input: "$$m.name", regex: searchTerm, options: "i" } },
              ],
            },
          },
        },
      },
    },
    { $match: { "dishes.0": { $exists: true } } },
    { $limit: 20 },
  ])
  .toArray();

printjson(matches);
