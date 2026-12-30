// Word lists for data/generate.js. Dish format: [name, category, price in tenge].

const maleNames = ["Arman", "Daniyar", "Yerlan", "Nursultan", "Timur", "Alikhan", "Sanzhar", "Bekzat", "Azamat", "Dias", "Marat", "Olzhas", "Adil", "Kairat", "Rustam", "Maksim", "Artyom", "Ilyas"];
const femaleNames = ["Aigerim", "Dana", "Madina", "Aruzhan", "Zhanel", "Kamila", "Asel", "Saltanat", "Aliya", "Togzhan", "Dinara", "Gulnaz", "Botagoz", "Anna", "Yekaterina", "Amina", "Inkar", "Malika"];
// Male form; the female form adds "a".
const surnames = ["Akhmetov", "Sadykov", "Omarov", "Suleimenov", "Ibragimov", "Kassymov", "Zhumabayev", "Nurlanov", "Abenov", "Tulegenov", "Iskakov", "Baimukhanov", "Yessenov", "Kim", "Ivanov", "Petrov", "Serikov", "Rakhimov", "Mukanov", "Dzhaksybekov"];

// Streets and an approximate centre [longitude, latitude] for each Astana district.
const districts = {
  Yesil: { center: [71.418, 51.115], streets: ["Kabanbay Batyr Ave", "Mangilik El Ave", "Dostyk St", "Turan Ave", "Syganak St"] },
  Nura: { center: [71.385, 51.105], streets: ["Uly Dala Ave", "Kerey Zhanibek Khandar St", "Hussein bin Talal St"] },
  Almaty: { center: [71.485, 51.145], streets: ["Tauelsizdik Ave", "Zhumabayev Ave", "Petrov St", "Manas St"] },
  Saryarka: { center: [71.4, 51.175], streets: ["Saryarka Ave", "Bogenbay Batyr Ave", "Seifullin St", "Zhenis Ave"] },
  Baikonyr: { center: [71.45, 51.185], streets: ["Abay Ave", "Republic Ave", "Valikhanov St", "Kenesary St"] },
};

const dishes = {
  Uyghur: [["Guiru lagman", "Main", 2400], ["Suiru lagman", "Main", 2500], ["Fried lagman", "Main", 2600], ["Ganfan", "Main", 2500], ["Dapanji chicken", "Main", 5900], ["Manty with beef", "Main", 2300], ["Manty with pumpkin", "Main", 1900], ["Ashlyanfu", "Salad", 1700], ["Beef samsa", "Bakery", 700], ["Tandoor bread", "Bakery", 350]],
  "Central Asian": [["Plov", "Main", 2300], ["Beshbarmak", "Main", 3900], ["Kuyrdak", "Main", 3200], ["Beef shashlik", "Grill", 1900], ["Lamb shashlik", "Grill", 2200], ["Chicken shashlik", "Grill", 1500], ["Shorpa", "Soup", 1900], ["Baursak, 10 pcs", "Bakery", 800], ["Achichuk salad", "Salad", 1200], ["Kazy platter", "Starter", 4500]],
  Italian: [["Margherita pizza", "Pizza", 2900], ["Pepperoni pizza", "Pizza", 3400], ["Four cheese pizza", "Pizza", 3800], ["Carbonara", "Pasta", 3100], ["Bolognese", "Pasta", 3000], ["Lasagne", "Pasta", 3300], ["Mushroom risotto", "Main", 3400], ["Caesar salad", "Salad", 2600], ["Minestrone", "Soup", 1900], ["Focaccia", "Bakery", 1200]],
  Japanese: [["Philadelphia roll", "Rolls", 3200], ["California roll", "Rolls", 2800], ["Baked salmon roll", "Rolls", 3100], ["Dragon roll", "Rolls", 3600], ["Tuna nigiri, 2 pcs", "Sushi", 1600], ["Ramen with chicken", "Soup", 2900], ["Miso soup", "Soup", 1300], ["Chicken udon", "Main", 2700], ["Shrimp tempura", "Starter", 3300], ["Seaweed salad", "Salad", 1700]],
  American: [["Classic burger", "Burgers", 2200], ["Cheeseburger", "Burgers", 2400], ["Double burger", "Burgers", 3300], ["Chicken burger", "Burgers", 2100], ["French fries", "Sides", 900], ["Onion rings", "Sides", 1100], ["Chicken wings, 8 pcs", "Starter", 2700], ["Chicken strips", "Starter", 2000], ["Coleslaw", "Salad", 900], ["BBQ ribs", "Grill", 5200]],
  Georgian: [["Khachapuri Adjarian", "Bakery", 2800], ["Khachapuri Imeretian", "Bakery", 2600], ["Khinkali, 5 pcs", "Main", 2500], ["Kharcho", "Soup", 2200], ["Chakhokhbili", "Main", 2900], ["Satsivi", "Starter", 2700], ["Lobio", "Main", 1900], ["Pkhali platter", "Starter", 2300], ["Eggplant rolls", "Starter", 2100], ["Pork mtsvadi", "Grill", 3000]],
  Turkish: [["Chicken doner", "Main", 1700], ["Beef doner", "Main", 2000], ["Iskender kebab", "Main", 3600], ["Adana kebab", "Grill", 3100], ["Lahmacun", "Bakery", 1600], ["Cheese pide", "Bakery", 2300], ["Lentil soup", "Soup", 1300], ["Hummus", "Starter", 1500], ["Shepherd salad", "Salad", 1600], ["Baklava, 4 pcs", "Dessert", 1800]],
};
const commonDishes = [["Black tea, 0.5 l", "Drinks", 600], ["Green tea, 0.5 l", "Drinks", 600], ["Coca-Cola, 0.5 l", "Drinks", 600], ["Still water, 0.5 l", "Drinks", 400], ["Berry mors, 1 l", "Drinks", 1200], ["Homemade lemonade", "Drinks", 1300], ["Cheesecake", "Dessert", 1900], ["Honey cake", "Dessert", 1600], ["Ice cream", "Dessert", 1000], ["Extra sauce", "Sides", 300]];

// [name, cuisines]. The first one is the restaurant from data/samples.
const restaurants = [
  ["Altyn Lagman", ["Uyghur", "Central Asian"]], ["Dastarkhan House", ["Central Asian"]], ["Pizza Bereke", ["Italian", "American"]], ["Sakura Astana", ["Japanese"]],
  ["Burger Dala", ["American"]], ["Tbilisi Courtyard", ["Georgian"]], ["Doner Bazaar", ["Turkish"]], ["Trattoria Esil", ["Italian"]],
  ["Navat Garden", ["Central Asian", "Uyghur"]], ["Tokyo Roll", ["Japanese"]], ["Istanbul Sofrasi", ["Turkish"]], ["Steppe Grill", ["Central Asian", "American"]],
  ["Khinkali Point", ["Georgian"]], ["Urumqi Noodles", ["Uyghur"]], ["Mamma Roma Astana", ["Italian"]], ["Samsa Station", ["Uyghur", "Central Asian"]],
  ["Umami Bar", ["Japanese"]], ["Smoke and Bun", ["American"]], ["Ankara Kebab", ["Turkish", "Georgian"]], ["Shanyrak Kitchen", ["Central Asian"]],
];

module.exports = { maleNames, femaleNames, surnames, districts, dishes, commonDishes, restaurants };
