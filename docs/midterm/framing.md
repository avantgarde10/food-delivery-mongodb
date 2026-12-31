# Project framing

## Goal and users
The system lets people in Astana order food from local restaurants and follow the order until it arrives. It keeps menus, orders and courier positions in one database, so that no confirmed order is lost and each side sees the current state.

- **Customers** find open restaurants and dishes, place orders, track them and view their history.
- **Restaurants** change order status, menu prices and availability, and view monthly revenue.
- **Couriers** send their position and update the status of deliveries.

Without such a system, orders are taken by phone: prices have to be read out, and the customer has to call again to learn where the order is.

## Why MongoDB
- A restaurant page needs the restaurant and its whole menu (22 reads/s at peak). Embedding up to 200 dishes gives one read by _id instead of a join.
- An order is read as a whole (11 reads/s): items, status history, restaurant name and courier contacts are stored inside it.
- An order with all its items is written in one atomic document write, without a multi-document transaction.
- Old orders keep the dish name and price at the time of purchase, even after the menu changes.

The cost: names and phone numbers are duplicated, so active orders must be updated when a courier changes their number, and MongoDB does not check references for us.

## Existing applications
Based on public descriptions of Glovo and Wolt, not on their internal design.

| What the product offers | Our inference about data | Our model |
|---|---|---|
| Real-time tracking of the delivery (both) | order status and courier position are read together; position changes often | status in orders, lastLocation in couriers |
| One-click reorder of favourite items (Glovo) | a past order keeps its list of items | items array inside orders |
| An order can wait until a courier is assigned (Glovo) | an order exists without a courier | courier field is optional |

**What our system does differently.** It is much smaller than these services: no payments, chat or ratings. Its focus is a restaurant revenue report that reads precomputed daily totals (restaurant_daily_stats) instead of summing all orders.

## Sources
- Glovo app description: https://apps.apple.com/ro/app/id951812684
- Glovo help: https://glovoapp.com/docs/eu/faq
- Wolt app description: https://apple.co/3ryTtNG
