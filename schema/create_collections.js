// Creates all 5 collections with strict JSON Schema + $expr validators and indexes.
// Run on an empty database:
//   mongosh "$MONGODB_URI" --file schema/create_collections.js

const DISTRICTS = ["Yesil", "Almaty", "Saryarka", "Baikonyr", "Nura"];
const PHONE_REGEX = "^\\+7\\d{10}$";
const ORDER_STATUSES = ["placed", "accepted", "cooking", "on_the_way", "delivered", "cancelled"];

// 1. restaurants
db.createCollection("restaurants", {
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: ["_id", "name", "cuisines", "district", "address", "isOpen", "menu"],
      additionalProperties: false,
      properties: {
        _id: { bsonType: "objectId" },
        name: { bsonType: "string", minLength: 1 },
        cuisines: {
          bsonType: "array",
          minItems: 1,
          maxItems: 5,
          items: { bsonType: "string", minLength: 1 },
        },
        district: { bsonType: "string", enum: DISTRICTS },
        address: { bsonType: "string", minLength: 1 },
        phone: { bsonType: "string", pattern: PHONE_REGEX },
        isOpen: { bsonType: "bool" },
        menu: {
          bsonType: "array",
          minItems: 0,
          maxItems: 200,
          items: {
            bsonType: "object",
            required: ["_id", "name", "category", "price", "available"],
            additionalProperties: false,
            properties: {
              _id: { bsonType: "objectId" },
              name: { bsonType: "string", minLength: 1 },
              category: { bsonType: "string", minLength: 1 },
              price: { bsonType: "int", minimum: 1 },
              available: { bsonType: "bool" },
            },
          },
        },
      },
    },
  },
  validationLevel: "strict",
  validationAction: "error",
});

db.restaurants.createIndex(
  { "menu.name": "text" },
  { default_language: "none", name: "idx_menu_name_text" }
);
db.restaurants.createIndex(
  { district: 1, cuisines: 1 },
  { name: "idx_district_cuisines" }
);

// 2. customers
db.createCollection("customers", {
  validator: {
    $and: [
      {
        $jsonSchema: {
          bsonType: "object",
          required: ["_id", "name", "phone", "registeredAt", "addresses"],
          additionalProperties: false,
          properties: {
            _id: { bsonType: "objectId" },
            name: { bsonType: "string", minLength: 1 },
            phone: { bsonType: "string", pattern: PHONE_REGEX },
            email: { bsonType: "string", pattern: "^[^@\\s]+@[^@\\s]+\\.[^@\\s]+$" },
            registeredAt: { bsonType: "date" },
            addresses: {
              bsonType: "array",
              minItems: 0,
              maxItems: 5,
              items: {
                bsonType: "object",
                required: ["label", "street", "district"],
                additionalProperties: false,
                properties: {
                  label: { bsonType: "string", minLength: 1 },
                  street: { bsonType: "string", minLength: 1 },
                  apartment: { bsonType: "string" },
                  district: { bsonType: "string", enum: DISTRICTS },
                },
              },
            },
          },
        },
      },
      {
        $expr: { $lte: ["$registeredAt", { $add: [{ $toDate: "$_id" }, 60000] }] },
      },
    ],
  },
  validationLevel: "strict",
  validationAction: "error",
});

// 3. couriers
db.createCollection("couriers", {
  validator: {
    $and: [
      {
        $jsonSchema: {
          bsonType: "object",
          required: ["_id", "name", "phone", "vehicle", "status"],
          additionalProperties: false,
          properties: {
            _id: { bsonType: "objectId" },
            name: { bsonType: "string", minLength: 1 },
            phone: { bsonType: "string", pattern: PHONE_REGEX },
            vehicle: { bsonType: "string", enum: ["foot", "bicycle", "scooter", "car"] },
            status: { bsonType: "string", enum: ["offline", "available", "busy"] },
            lastLocation: {
              bsonType: "object",
              required: ["point", "updatedAt"],
              additionalProperties: false,
              properties: {
                point: {
                  bsonType: "object",
                  required: ["type", "coordinates"],
                  additionalProperties: false,
                  properties: {
                    type: { bsonType: "string", enum: ["Point"] },
                    coordinates: {
                      bsonType: "array",
                      minItems: 2,
                      maxItems: 2,
                      items: { bsonType: ["double", "int"] },
                    },
                  },
                },
                updatedAt: { bsonType: "date" },
              },
            },
          },
        },
      },
      {
        $expr: {
          $or: [
            { $eq: [{ $type: "$lastLocation" }, "missing"] },
            { $lte: ["$lastLocation.updatedAt", { $toDate: "2100-01-01" }] },
          ],
        },
      },
    ],
  },
  validationLevel: "strict",
  validationAction: "error",
});

// 4. orders
db.createCollection("orders", {
  validator: {
    $and: [
      {
        $jsonSchema: {
          bsonType: "object",
          required: [
            "_id",
            "status",
            "placedAt",
            "customer",
            "restaurant",
            "deliveryAddress",
            "items",
            "itemsTotal",
            "deliveryFee",
            "total",
            "statusHistory",
          ],
          additionalProperties: false,
          properties: {
            _id: { bsonType: "objectId" },
            status: { bsonType: "string", enum: ORDER_STATUSES },
            placedAt: { bsonType: "date" },
            customer: {
              bsonType: "object",
              required: ["_id", "name", "phone"],
              additionalProperties: false,
              properties: {
                _id: { bsonType: "objectId" },
                name: { bsonType: "string", minLength: 1 },
                phone: { bsonType: "string", pattern: PHONE_REGEX },
              },
            },
            restaurant: {
              bsonType: "object",
              required: ["_id", "name"],
              additionalProperties: false,
              properties: {
                _id: { bsonType: "objectId" },
                name: { bsonType: "string", minLength: 1 },
              },
            },
            courier: {
              bsonType: "object",
              required: ["_id", "name", "phone"],
              additionalProperties: false,
              properties: {
                _id: { bsonType: "objectId" },
                name: { bsonType: "string", minLength: 1 },
                phone: { bsonType: "string", pattern: PHONE_REGEX },
              },
            },
            deliveryAddress: {
              bsonType: "object",
              required: ["street", "district"],
              additionalProperties: false,
              properties: {
                street: { bsonType: "string", minLength: 1 },
                apartment: { bsonType: "string" },
                district: { bsonType: "string", enum: DISTRICTS },
              },
            },
            items: {
              bsonType: "array",
              minItems: 1,
              maxItems: 10,
              items: {
                bsonType: "object",
                required: ["menuItemId", "name", "price", "quantity"],
                additionalProperties: false,
                properties: {
                  menuItemId: { bsonType: "objectId" },
                  name: { bsonType: "string", minLength: 1 },
                  price: { bsonType: "int", minimum: 1 },
                  quantity: { bsonType: "int", minimum: 1, maximum: 20 },
                },
              },
            },
            itemsTotal: { bsonType: "int", minimum: 0 },
            deliveryFee: { bsonType: "int", minimum: 0 },
            total: { bsonType: "int", minimum: 0 },
            statusHistory: {
              bsonType: "array",
              minItems: 1,
              maxItems: 6,
              items: {
                bsonType: "object",
                required: ["status", "at"],
                additionalProperties: false,
                properties: {
                  status: { bsonType: "string", enum: ORDER_STATUSES },
                  at: { bsonType: "date" },
                },
              },
            },
          },
        },
      },
      {
        $expr: {
          $and: [
            { $eq: ["$total", { $add: ["$itemsTotal", "$deliveryFee"] }] },
            { $lte: ["$placedAt", { $add: [{ $toDate: "$_id" }, 60000] }] },
          ],
        },
      },
    ],
  },
  validationLevel: "strict",
  validationAction: "error",
});

db.orders.createIndex(
  { "customer._id": 1, placedAt: -1 },
  { name: "idx_customer_placedAt" }
);

// 5. restaurant_daily_stats
db.createCollection("restaurant_daily_stats", {
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: ["_id", "restaurantId", "day", "ordersDelivered", "revenue"],
      additionalProperties: false,
      properties: {
        _id: { bsonType: "objectId" },
        restaurantId: { bsonType: "objectId" },
        day: { bsonType: "string", pattern: "^\\d{4}-\\d{2}-\\d{2}$" },
        ordersDelivered: { bsonType: "int", minimum: 0 },
        revenue: { bsonType: ["long", "int"], minimum: 0 },
      },
    },
  },
  validationLevel: "strict",
  validationAction: "error",
});

db.restaurant_daily_stats.createIndex(
  { restaurantId: 1, day: 1 },
  { unique: true, name: "idx_restaurant_day_unique" }
);

print("Created 5 collections with strict validators and indexes.");
