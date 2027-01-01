// Usage (from app/): npm install && node index.js
const path = require("path");
const { MongoClient, ObjectId } = require("mongodb");

const RESTAURANT_ID = new ObjectId("6a9669e04c1e2b7a90d30001");
const CUSTOMER_ID = new ObjectId("6aa7af5c4c1e2b7a90d10001");
const ITEM_ID = new ObjectId("6a9669e04c1e2b7a90d3a001");
const DELIVERY_FEE = 700;

// Read ../.env if it exists; an exported MONGODB_URI also works.
try {
  process.loadEnvFile?.(path.join(__dirname, "..", ".env"));
} catch (err) {
  if (err.code !== "ENOENT") throw err;
}

// Write (operation 1): prices are taken from the menu, never typed by the client.
async function placeOrder(db, quantity) {
  const customer = await db.collection("customers").findOne({ _id: CUSTOMER_ID });
  const restaurant = await db.collection("restaurants").findOne({ _id: RESTAURANT_ID, isOpen: true });
  const item = restaurant?.menu.find((m) => m._id.equals(ITEM_ID) && m.available);
  if (!customer || !item) throw new Error("Customer or available dish not found: load the data first");

  const { street, apartment, district } = customer.addresses[0];
  const now = new Date();
  const itemsTotal = item.price * quantity;

  const result = await db.collection("orders").insertOne(
    {
      status: "placed",
      placedAt: now,
      customer: { _id: customer._id, name: customer.name, phone: customer.phone },
      restaurant: { _id: restaurant._id, name: restaurant.name },
      deliveryAddress: { street, ...(apartment && { apartment }), district },
      items: [{ menuItemId: item._id, name: item.name, price: item.price, quantity }],
      itemsTotal,
      deliveryFee: DELIVERY_FEE,
      total: itemsTotal + DELIVERY_FEE,
      statusHistory: [{ status: "placed", at: now }],
    },
    { writeConcern: { w: "majority" } }
  );
  return result.insertedId;
}

// Read (operation 3): the order screen.
function getOrder(db, orderId) {
  return db.collection("orders").findOne(
    { _id: orderId },
    { projection: { status: 1, "restaurant.name": 1, courier: 1, items: 1, total: 1 } }
  );
}

async function main() {
  if (!process.env.MONGODB_URI) throw new Error("MONGODB_URI is not set");
  const client = new MongoClient(process.env.MONGODB_URI);
  try {
    const db = client.db("food_delivery");
    const id = await placeOrder(db, 2);
    console.log(await getOrder(db, id));
  } finally {
    await client.close();
  }
}

main().catch((err) => {
  console.error(err.message, JSON.stringify(err.errInfo, null, 2));
  process.exitCode = 1;
});
