# Final CRD and Schema Validators

## Changes from Assignment 3

While turning the Assignment 3 design into a working MongoDB database, we made three small adjustments to keep the schema and generated data consistent:

1. **Order items limit (`1–10`):** Assignment 3 mentioned both `1–10` (in Step 2) and `1–30` (on the CRD and in Step 3). We unified the limit to `1–10` items per order across both the validator and the data generator.
2. **Courier status naming:** Changed `"free"` to `"available"` in the courier status enum (`["offline", "available", "busy"]`) so the status is clearer in queries and application code.
3. **District spelling:** Standardized `"Baikonur"` to `"Baikonyr"` across all district enums (`["Yesil", "Almaty", "Saryarka", "Baikonyr", "Nura"]`) to match the official spelling used in Astana and in our dataset.

All five collections (`restaurants`, `customers`, `couriers`, `orders`, `restaurant_daily_stats`) and their embedding/referencing choices remain the same as in Assignment 3 (`docs/a3/CRD.png`).

## Validators (`schema/create_collections.js`)

Every collection is created with `validationLevel: "strict"` and `validationAction: "error"`, so both inserts and updates are checked and invalid writes are rejected. All schemas also set `additionalProperties: false` to catch misspelled or unexpected field names.

| Collection | Main `$jsonSchema` rules | Extra `$expr` checks |
|---|---|---|
| `restaurants` | Required fields, 1–5 cuisines, valid district enum, phone regex `^\+7\d{10}$` (optional), embedded `menu` array (0–200 items, `price >= 1` as `int`). | None |
| `customers` | Required profile fields, phone regex, optional email regex, embedded `addresses` array (0–5 items, valid district). | `registeredAt <= $$NOW` |
| `couriers` | Required fields, `vehicle` enum (`foot`, `bicycle`, `scooter`, `car`), `status` enum (`offline`, `available`, `busy`), optional `lastLocation` with GeoJSON `Point` (`[lon, lat]`). | When `lastLocation` exists, `lastLocation.updatedAt <= $$NOW` |
| `orders` | Required fields, `status` enum, embedded `customer`, `restaurant`, optional `courier`, `deliveryAddress`, `items` (1–10 items, `quantity` 1–20, `price >= 1`), `statusHistory` (1–6 entries). | `total == itemsTotal + deliveryFee` and `placedAt <= $$NOW` |
| `restaurant_daily_stats` | Required `restaurantId`, `day` (`YYYY-MM-DD` regex), `ordersDelivered >= 0` (`int`), `revenue >= 0` (`long`/`int`). | None |

## Indexes

Besides the default `_id` index on every collection, `schema/create_collections.js` creates four secondary indexes:

| Collection | Index | Options / Purpose |
|---|---|---|
| `restaurants` | `{ "menu.name": "text" }` | `default_language: "none"` — dish search across mixed-language names (Operation 5) |
| `restaurants` | `{ district: 1, cuisines: 1 }` | Filter open restaurants by district and cuisine (Operation 6) |
| `orders` | `{ "customer._id": 1, placedAt: -1 }` | Customer order history sorted newest-first (Operation 8) |
| `restaurant_daily_stats` | `{ restaurantId: 1, day: 1 }` | `unique: true` — daily upsert on delivery and monthly revenue report (Operations 4 and 10) |

## Rejected insert example (`schema/test_validation_error.js`)

To test that `$expr` validation works, we attempt to insert an order where `itemsTotal` is `2400`, `deliveryFee` is `700`, and `total` is set to `9999` instead of `3100`.

MongoDB rejects the insert with error code `121` (`Document failed validation`):

```text
Rejected as expected!
Code: 121
Message: Document failed validation
{
  failingDocumentId: ObjectId('...'),
  details: {
    operatorName: '$and',
    clausesNotSatisfied: [
      {
        index: 1,
        details: {
          operatorName: '$expr',
          specifiedAs: {
            '$expr': {
              '$and': [
                { '$eq': [ '$total', { '$add': [ '$itemsTotal', '$deliveryFee' ] } ] },
                { '$lte': [ '$placedAt', '$$NOW' ] }
              ]
            }
          },
          reason: 'expression did not match',
          expressionResult: false
        }
      }
    ]
  }
}
```

**Why it failed:** All `$jsonSchema` field types and limits passed (clause 0 of `$and`), but clause 1 (`$expr`) evaluated `9999 == 2400 + 700` to `false`. Because `validationAction` is `"error"`, the document is not written to `orders`.
