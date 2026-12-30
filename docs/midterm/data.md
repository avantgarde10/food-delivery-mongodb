# Data description

All data is synthetic and is produced by `data/generate.js`. The generator uses a fixed random seed, so every run writes the same files. Names, phones and emails are invented; restaurants are fictional.

| Collection | Documents | Loaded with |
|---|---:|---|
| `orders` | 1,212 | `mongoimport` |
| `restaurant_daily_stats` | 782 | `insertMany` |
| `customers` | 200 | `mongoimport` |
| `couriers` | 30 | `insertMany` |
| `restaurants` | 20 (461 menu items) | `mongoimport` |

The two largest collections, `orders` and `restaurant_daily_stats`, are well above the required 100 documents.

## What makes the data realistic

- **Dates.** Orders cover 1 September to 29 December 2026: 217, 284, 326 and 385 orders per month. Demand grows, is higher from Friday to Sunday, and has lunch and dinner peaks.
- **Popular and rare dishes.** Dishes are chosen with Zipf-like weights. The most popular one, Guiru lagman, appears in 113 orders; 54 dishes were ordered once and 42 never.
- **Restaurants and customers.** Altyn Lagman has 229 orders, the least popular restaurants have 17. The most active customer has 47 orders, many have one or two, and some have none.
- **Statuses.** 1,109 orders are delivered and 91 cancelled. 12 are in progress at the moment of the snapshot (29 December, 20:00 Astana time), three in each active status.
- **Order size.** An order has 1 to 10 different items, usually one to three. This satisfies both limits mentioned in Assignment 3 (1–10 and 1–30).
- **Price history.** About a quarter of the dishes became more expensive on 1 November. Older orders keep the old price, which shows why the price is copied into the order.

## Consistency rules

- Every reference points to an existing document, and each `menuItemId` belongs to the menu of the order's restaurant.
- `itemsTotal` is the sum of price × quantity, and `total = itemsTotal + deliveryFee`.
- An order is never placed before the customer registered. `status` equals the last element of `statusHistory`.
- `courier` is missing until the order is on the way. A courier carries one order at a time and is `busy` while doing so.
- `restaurant_daily_stats` is calculated from delivered orders: `revenue` is the sum of `total`, and the day is the day of `placedAt` in Astana time (UTC+5).

Values used: order status `placed`, `accepted`, `cooking`, `on_the_way`, `delivered`, `cancelled`; courier status `available`, `busy`, `offline`; vehicle `bicycle`, `scooter`, `car`.

## Reference check

`data/check_references.js` joins every referencing field with its target collection using `$lookup` and counts documents for which nothing was found. For `menuItemId` it searches inside the embedded `menu` array of the same restaurant. On the loaded data it prints `Broken references: 0`.
