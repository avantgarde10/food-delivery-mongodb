// Generates all five collections as Extended JSON, one document per line.
// Run from the repository root:  node data/generate.js
//
// The random generator has a fixed seed and the "current moment" is a constant,
// so every run on every computer writes exactly the same files.

const fs = require("fs");
const path = require("path");
const dict = require("./dictionaries");

const SEED = 2524;
const CUSTOMERS = 200;
const COURIERS = 30;
const FINISHED_ORDERS = 1200;
const ACTIVE_ORDERS = 12;
const MAX_ITEMS = 10; // positions in one order; fits both limits from A3 (1-10 and 1-30)

const MINUTE = 60 * 1000;
const DAY = 24 * 60 * MINUTE;
const ASTANA = 5 * 60 * MINUTE; // UTC+5, no daylight saving time
const FIRST_DAY = Date.parse("2026-09-01T00:00:00+05:00");
const NOW = Date.parse("2026-12-29T20:00:00+05:00"); // moment of the snapshot
const PRICE_CHANGE = Date.parse("2026-11-01T00:00:00+05:00");

// ---------- random helpers ----------

let state = SEED;
function random() { // mulberry32
  state = (state + 0x6d2b79f5) | 0;
  let t = Math.imul(state ^ (state >>> 15), 1 | state);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
const int = (min, max) => min + Math.floor(random() * (max - min + 1));
const pick = (list) => list[int(0, list.length - 1)];
const chance = (p) => random() < p;

// Picks an element with probability proportional to weight(element).
function pickWeighted(list, weight) {
  let point = random() * list.reduce((sum, x) => sum + weight(x), 0);
  for (const x of list) {
    point -= weight(x);
    if (point < 0) return x;
  }
  return list[list.length - 1];
}
function shuffle(list) {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = int(0, i);
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// ---------- Extended JSON helpers ----------

// Same layout as in data/samples: 4 bytes of creation time + a constant + a number.
const oid = (time, tail) => ({ $oid: Math.floor(time / 1000).toString(16) + "4c1e2b7a90" + tail });
const tail = (prefix, n) => prefix + n.toString(16).padStart(4, "0");
const date = (time) => ({ $date: new Date(time).toISOString() });
const dayInAstana = (time) => new Date(time + ASTANA).toISOString().slice(0, 10);

const sample = (name) => JSON.parse(fs.readFileSync(path.join(__dirname, "samples", name + ".json"), "utf8"));
const samplePhones = ["customers", "couriers"].map((name) => sample(name).phone);

const usedPhones = new Set(samplePhones);
function mobilePhone() {
  let phone;
  do phone = "+77" + pick(["01", "02", "05", "07", "47", "75", "77", "78"]) + int(1000000, 9999999);
  while (usedPhones.has(phone));
  usedPhones.add(phone);
  return phone;
}
function personName() {
  if (chance(0.5)) return `${pick(dict.maleNames)} ${pick(dict.surnames)}`;
  const surname = pick(dict.surnames);
  return `${pick(dict.femaleNames)} ${surname}${surname.endsWith("v") ? "a" : ""}`;
}
const districtNames = Object.keys(dict.districts);
const street = (district) => `${pick(dict.districts[district].streets)} ${int(1, 90)}`;

// ---------- restaurants ----------

let menuNumber = 0xa003; // a001-a003 are used by the sample restaurant
const restaurants = dict.restaurants.map(([name, cuisines], i) => {
  const created = FIRST_DAY - int(5, 200) * DAY;
  const base = i === 0 ? sample("restaurants") : {
    _id: oid(created, tail("d3", i + 1)),
    name,
    cuisines,
    district: pick(districtNames),
    address: "",
    phone: "+77172" + (550000 + i * 137),
    isOpen: i !== 13, // one restaurant is closed
    menu: [],
  };
  if (i > 0) base.address = street(base.district);

  const known = new Set(base.menu.map((dish) => dish.name));
  const pool = [...cuisines.flatMap((c) => dict.dishes[c]), ...dict.commonDishes];
  for (const [dish, category, price] of pool) {
    if (known.has(dish)) continue;
    menuNumber++;
    base.menu.push({
      _id: oid(created, tail("d3", menuNumber)),
      name: dish,
      category,
      price: Math.round((price * (0.9 + random() * 0.25)) / 100) * 100,
      available: chance(0.93),
    });
  }
  return base;
});

// Popularity by rank (Zipf-like): the first dish of the shuffled menu sells most,
// the last ones are ordered rarely. Restaurants are ranked by their position.
const restaurantWeight = new Map(restaurants.map((r, i) => [r, 1 / (i + 2)]));
const dishWeight = new Map();
const oldPrice = new Map();
for (const r of restaurants) {
  shuffle(r.menu).forEach((dish, rank) => {
    dishWeight.set(dish, 1 / (rank + 1));
    // Every fourth dish was about 10% cheaper before 1 November.
    const before = Math.round((dish.price * 0.9) / 50) * 50;
    oldPrice.set(dish, chance(0.25) ? before : dish.price);
  });
}

// ---------- customers ----------

const customers = [sample("customers")];
const registered = new Map([[customers[0], Date.parse(customers[0].registeredAt.$date)]]);
for (let i = 1; i < CUSTOMERS; i++) {
  const time = FIRST_DAY - 150 * DAY + int(0, 260 * 24 * 60) * MINUTE;
  const name = personName();
  const customer = {
    _id: oid(time, tail("d1", i + 1)),
    name,
    phone: mobilePhone(),
    email: `${name.toLowerCase().replace(" ", ".")}${i + 1}@example.com`,
    registeredAt: date(time),
    addresses: ["Home", "Work", "Parents", "Friends", "Dacha"]
      .slice(0, pickWeighted([1, 2, 3, 4, 5], (n) => 1 / (n * n)))
      .map((label) => {
        const district = pick(districtNames);
        return { label, street: street(district), apartment: String(int(1, 250)), district };
      }),
  };
  customers.push(customer);
  registered.set(customer, time);
}
// A few loyal customers order often, most order from time to time.
const customerWeight = new Map(customers.map((c, i) => [c, 1 / (i + 10)]));

// ---------- couriers (status and location are filled in after the orders) ----------

const couriers = [sample("couriers")];
for (let i = 1; i < COURIERS; i++) {
  couriers.push({
    _id: oid(FIRST_DAY - int(1, 200) * DAY, tail("d2", i + 1)),
    name: `${pick(dict.maleNames)} ${pick(dict.surnames)}`,
    phone: mobilePhone(),
    vehicle: pick(["bicycle", "scooter", "car", "car"]),
  });
}
const freeFrom = new Map(couriers.map((c) => [c, 0])); // a courier carries one order at a time

// ---------- orders ----------

// Lunch and dinner peaks. All orders are placed between 10:00 and 21:59 Astana time,
// so an order is always finished on the calendar day on which it was placed.
const hourWeight = { 10: 1, 11: 2, 12: 5, 13: 6, 14: 4, 15: 2, 16: 2, 17: 3, 18: 6, 19: 8, 20: 6, 21: 3 };
const hours = Object.keys(hourWeight).map(Number);
const days = [];
for (let t = FIRST_DAY; t < NOW; t += DAY) days.push(t);
const dayWeight = (t) => {
  const weekday = new Date(t + ASTANA).getUTCDay();
  const growth = 1 + (t - FIRST_DAY) / (NOW - FIRST_DAY); // twice as many orders by the end
  return growth * ([0, 5, 6].includes(weekday) ? 1.5 : 1);
};

function buildOrder(placed, history, status, restaurant) {
  const customer = pickWeighted(customers.filter((c) => registered.get(c) < placed), (c) => customerWeight.get(c));
  const { label, ...deliveryAddress } = pick(customer.addresses);

  const count = pickWeighted([...Array(MAX_ITEMS).keys()].map((n) => n + 1), (n) => 1 / (n * n * 0.4 + 1));
  const active = !["delivered", "cancelled"].includes(status);
  const menu = restaurant.menu.filter((dish) => dish.available || !active); // sold-out dishes cannot be in a current order
  const chosen = new Set();
  while (chosen.size < count) chosen.add(pickWeighted(menu, (dish) => dishWeight.get(dish)));
  const items = [...chosen].map((dish) => ({
    menuItemId: dish._id,
    name: dish.name,
    price: placed < PRICE_CHANGE ? oldPrice.get(dish) : dish.price,
    quantity: pickWeighted([1, 2, 3, 4], (n) => 1 / (n * n)),
  }));
  const itemsTotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const deliveryFee = itemsTotal >= 15000 ? 0 : deliveryAddress.district === restaurant.district ? 500 : pick([700, 900, 1100]);

  const order = {
    status,
    placedAt: date(placed),
    customer: { _id: customer._id, name: customer.name, phone: customer.phone },
    restaurant: { _id: restaurant._id, name: restaurant.name },
  };
  const onTheWay = history.find((h) => h.status === "on_the_way");
  if (onTheWay) {
    const end = history[history.length - 1].at;
    const courier = pick(couriers.filter((c) => freeFrom.get(c) <= onTheWay.at));
    freeFrom.set(courier, status === "delivered" ? end : Infinity);
    order.courier = { _id: courier._id, name: courier.name, phone: courier.phone };
  }
  return {
    ...order,
    deliveryAddress,
    items,
    itemsTotal,
    deliveryFee,
    total: itemsTotal + deliveryFee,
    statusHistory: history.map((h) => ({ status: h.status, at: date(h.at) })),
  };
}

// Status history of an order: placed -> accepted -> cooking -> on_the_way -> delivered.
function buildHistory(placed, lastStatus) {
  const gaps = { accepted: [1, 5], cooking: [1, 5], on_the_way: [12, 35], delivered: [10, 40] };
  const history = [{ status: "placed", at: placed }];
  let at = placed;
  for (const [status, [min, max]] of Object.entries(gaps)) {
    if (history[history.length - 1].status === lastStatus) break;
    at += int(min, max) * MINUTE;
    history.push({ status, at });
  }
  return history;
}

const placedTimes = [];
while (placedTimes.length < FINISHED_ORDERS) {
  const time = pickWeighted(days, dayWeight) + pickWeighted(hours, (h) => hourWeight[h]) * 60 * MINUTE + int(0, 59 * 60) * 1000;
  if (time < NOW - 120 * MINUTE) placedTimes.push(time); // finished before the snapshot
}
placedTimes.sort((a, b) => a - b);

const orders = placedTimes.map((placed) => {
  const restaurant = pickWeighted(restaurants, (r) => restaurantWeight.get(r));
  if (!chance(0.07)) return buildOrder(placed, buildHistory(placed, "delivered"), "delivered", restaurant);
  const history = buildHistory(placed, pick(["placed", "accepted", "cooking"]));
  history.push({ status: "cancelled", at: history[history.length - 1].at + int(1, 5) * MINUTE });
  return buildOrder(placed, history, "cancelled", restaurant);
});

// Orders in progress at the moment of the snapshot. [status, placed N minutes ago]
const open = restaurants.filter((r) => r.isOpen);
const stages = [["on_the_way", 50], ["cooking", 14], ["accepted", 7], ["placed", 2]];
for (let i = ACTIVE_ORDERS - 1; i >= 0; i--) {
  const [status, minutes] = stages[Math.floor((ACTIVE_ORDERS - 1 - i) / (ACTIVE_ORDERS / stages.length))];
  const placed = NOW - minutes * MINUTE - int(0, 59) * 1000;
  orders.push(buildOrder(placed, buildHistory(placed, status), status, pickWeighted(open, (r) => restaurantWeight.get(r))));
}
orders.forEach((order, i) => {
  orders[i] = { _id: oid(Date.parse(order.placedAt.$date), tail("d4", i + 1)), ...order };
});

// ---------- courier status and last location ----------

couriers.forEach((courier, i) => {
  const busy = freeFrom.get(courier) === Infinity;
  const [longitude, latitude] = dict.districts[pick(districtNames)].center;
  const offline = !busy && chance(0.3);
  courier.status = busy ? "busy" : offline ? "offline" : "available";
  courier.lastLocation = {
    point: {
      type: "Point",
      coordinates: [longitude, latitude].map((x) => Number((x + (random() - 0.5) * 0.03).toFixed(5))),
    },
    updatedAt: date(NOW - (offline ? int(120, 3 * 24 * 60) * MINUTE : int(5, 90) * 1000)),
  };
});

// ---------- restaurant_daily_stats: computed from delivered orders ----------

const statsByKey = new Map();
for (const order of orders.filter((o) => o.status === "delivered")) {
  const day = dayInAstana(Date.parse(order.placedAt.$date));
  const key = day + order.restaurant._id.$oid;
  const row = statsByKey.get(key) || { restaurantId: order.restaurant._id, day, ordersDelivered: 0, revenue: 0 };
  row.ordersDelivered += 1;
  row.revenue += order.total;
  statsByKey.set(key, row);
}
const stats = [...statsByKey.keys()].sort().map((key, i) => {
  const row = statsByKey.get(key);
  const endOfDay = Date.parse(row.day + "T23:59:00+05:00");
  return { _id: oid(Math.min(endOfDay, NOW), tail("d5", i + 1)), ...row, revenue: { $numberLong: String(row.revenue) } };
});

// ---------- output ----------

const out = path.join(__dirname, "generated");
fs.mkdirSync(out, { recursive: true });
const collections = { customers, couriers, restaurants, orders, restaurant_daily_stats: stats };
for (const [name, docs] of Object.entries(collections)) {
  fs.writeFileSync(path.join(out, name + ".json"), docs.map((d) => JSON.stringify(d)).join("\n") + "\n");
  console.log(`${name}: ${docs.length}`);
}
