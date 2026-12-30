-- TheGroceryAPI sample data for an empty, isolated test schema only.
-- Tables must exist. Run once per clean database or roll back between tests.
-- Explicit IDs preserve the links between users, profiles, products and carts.

INSERT INTO users (user_id, username, hashed_password, role) VALUES
  (1, 'user', '$2a$10$NkufUPF3V8dEPSZeo1fzHe9ScBu.LOay9S3N32M84yuUM2OJYEJ/.', 'ROLE_USER'),
  (2, 'admin', '$2a$10$lfQi9jSfhZZhfS6/Kyzv3u3418IgnWXWDQDk7IbcwlCFPgxg9Iud2', 'ROLE_ADMIN'),
  (3, 'george', '$2a$10$lfQi9jSfhZZhfS6/Kyzv3u3418IgnWXWDQDk7IbcwlCFPgxg9Iud2', 'ROLE_USER');

INSERT INTO profiles (user_id, first_name, last_name, phone, email, address, city, state, zip) VALUES
  (1, 'Joe', 'Joesephus', '800-555-1234', 'joejoesephus@email.com', '789 Oak Avenue', 'Dallas', 'TX', '75051'),
  (2, 'Adam', 'Admamson', '800-555-1212', 'aaadamson@email.com', '456 Elm Street', 'Dallas', 'TX', '75052'),
  (3, 'George', 'Jetson', '800-555-9876', 'george.jetson@email.com', '123 Birch Parkway', 'Dallas', 'TX', '75051');

INSERT INTO categories (category_id, name, description) VALUES
  (1, 'Fresh Produce', 'Fresh fruits, vegetables, and organic produce.'),
  (2, 'Dairy & Eggs', 'Milk, cheese, yogurt, eggs, and dairy products.'),
  (3, 'Pantry Staples', 'Canned goods, grains, spices, and cooking essentials.');

INSERT INTO products (product_id, name, price, category_id, description, subcategory, image_url, stock, featured) VALUES
  (1, 'Organic Bananas', 3.99, 1, 'Fresh organic bananas, perfect for snacking or smoothies.', 'Organic', 'bananas.jpg', 100, 1),
  (2, 'Gala Apples', 4.99, 1, 'Crisp and sweet Gala apples, great for lunch boxes.', 'Fresh', 'gala-apples.jpg', 80, 1),
  (3, 'Fresh Spinach', 2.99, 1, 'Organic baby spinach leaves, perfect for salads.', 'Organic', 'spinach.jpg', 60, 0),
  (4, 'Plum Tomatoes', 3.49, 1, 'Fresh Plum tomatoes, ideal for cooking and sauces.', 'Fresh', 'plum-tomatoes.jpg', 75, 1),
  (5, 'Organic Carrots', 2.79, 1, 'Sweet and crunchy organic carrots, great for snacking.', 'Organic', 'carrots.jpg', 90, 0),
  (6, 'Fresh Broccoli', 3.99, 1, 'Green broccoli crowns, packed with vitamins and nutrients.', 'Fresh', 'broccoli.jpg', 45, 1),
  (7, 'Red Bell Peppers', 4.49, 1, 'Crisp red bell peppers, perfect for stir-fries and salads.', 'Fresh', 'red-bell-peppers.jpg', 50, 0),
  (8, 'Organic Strawberries', 5.99, 1, 'Sweet and juicy organic strawberries, seasonal favorite.', 'Organic', 'strawberries.jpg', 40, 1),
  (9, 'Fresh Avocados', 6.99, 1, 'Ripe Hass avocados, perfect for toast and guacamole.', 'Fresh', 'avocados.jpg', 70, 0),
  (10, 'Sweet Potatoes', 3.29, 1, 'Nutritious orange sweet potatoes, great for baking.', 'Fresh', 'sweet-potatoes.jpg', 85, 0),
  (11, 'Organic Blueberries', 7.99, 1, 'Antioxidant-rich organic blueberries, perfect for breakfast.', 'Organic', 'blueberries.jpg', 35, 1),
  (12, 'Fresh Cilantro', 1.99, 1, 'Aromatic fresh cilantro, essential for Mexican cuisine.', 'Fresh', 'cilantro.jpg', 60, 0),
  (13, 'Cucumber', 2.49, 1, 'Fresh cucumbers, great for salads and hydrating snacks.', 'Fresh', 'cucumber.jpg', 65, 0),
  (14, 'Red Onions', 2.99, 1, 'Sharp and flavorful red onions for cooking and salads.', 'Fresh', 'red-onions.jpg', 80, 0),
  (15, 'Organic Lemons', 4.99, 1, 'Juicy organic lemons, perfect for cooking and drinks.', 'Organic', 'lemons.jpg', 70, 0),
  (16, 'Fresh Garlic', 1.79, 1, 'Aromatic garlic bulbs, essential for flavor in cooking.', 'Fresh', 'garlic.jpg', 95, 1),
  (17, 'Baby Potatoes', 3.99, 1, 'Small creamy potatoes, perfect for roasting whole.', 'Fresh', 'baby-potatoes.jpg', 75, 0),
  (18, 'Organic Kale', 3.49, 1, 'Nutrient-dense organic kale leaves for healthy meals.', 'Organic', 'kale.jpg', 40, 0),
  (19, 'Fresh Limes', 3.99, 1, 'Tart and juicy limes, essential for cocktails and cooking.', 'Fresh', 'limes.jpg', 60, 0),
  (20, 'Nitro Cold Brew', 6.99, 1, 'Nitro brewed cold coffee', 'Local', 'cold-brew.jpg', 55, 1),
  (21, 'Large Grade A Eggs', 3.99, 2, 'Fresh large eggs from free-range chickens.', 'Fresh', 'large-eggs.jpg', 80, 0),
  (22, 'Sharp Cheddar Cheese', 5.99, 2, 'Aged sharp cheddar cheese, perfect for sandwiches.', 'Fresh', 'cheddar-cheese.jpg', 40, 0),
  (23, 'Greek Yogurt Plain', 4.99, 2, 'Thick and creamy Greek yogurt, high in protein.', 'Low-Fat', 'greek-yogurt.jpg', 60, 1),
  (24, 'Unsalted Butter', 4.79, 2, 'Premium unsalted butter for baking and cooking.', 'Fresh', 'butter.jpg', 70, 0),
  (25, 'Mozzarella Cheese', 4.49, 2, 'Fresh mozzarella cheese, great for pizza and caprese.', 'Fresh', 'mozzarella.jpg', 35, 1),
  (26, 'Heavy Cream', 3.99, 2, 'Rich heavy cream for cooking and whipping.', 'Fresh', 'heavy-cream.jpg', 45, 0),
  (27, 'Cottage Cheese', 3.49, 2, 'Low-fat cottage cheese, high in protein.', 'Low-Fat', 'cottage-cheese.jpg', 50, 0),
  (28, 'Parmesan Cheese', 8.99, 2, 'Aged Parmesan cheese, freshly grated.', 'Fresh', 'parmesan-cheese.jpg', 25, 1),
  (29, 'Almond Milk', 3.99, 2, 'Unsweetened almond milk, dairy-free alternative.', 'Vegan', 'almond-milk.jpg', 55, 1),
  (30, 'Cream Cheese', 2.99, 2, 'Smooth cream cheese, perfect for bagels and baking.', 'Fresh', 'cream-cheese.jpg', 65, 0),
  (31, 'Gruyere', 6.49, 2, 'Nutty Swiss cheese with classic holes.', 'Imported', 'gruyere.jpg', 30, 0),
  (32, 'Crema', 2.79, 2, 'Tangy sour crema for topping and cooking.', 'Fresh', 'sour-cream.jpg', 55, 0),
  (33, 'Oat Milk', 4.49, 2, 'Creamy oat milk, sustainable plant-based option.', 'Vegan', 'oat-milk.jpg', 45, 1),
  (34, 'Goat Cheese', 7.99, 2, 'Creamy goat cheese with tangy flavor.', 'Local', 'goat-cheese.jpg', 20, 0),
  (35, 'Ice Cream', 8.99, 2, 'Whole milk ice cream for hungry stomachs.', 'Frozen', 'ice-cream.jpg', 40, 0),
  (36, 'Ricotta Cheese', 4.99, 2, 'Fresh ricotta cheese, perfect for lasagna and desserts.', 'Fresh', 'ricotta-cheese.jpg', 35, 0),
  (37, 'Coconut Milk', 3.49, 2, 'Canned coconut milk for cooking and baking.', 'Canned', 'coconut-milk.jpg', 60, 0),
  (38, 'Baklava', 5.99, 2, 'Flaky honey goodness', 'Local', 'baklava.jpg', 35, 1),
  (39, 'Jasmine Rice 5lb', 6.99, 3, 'Fragrant jasmine rice, perfect for Asian dishes.', 'Whole Grain', 'jasmine-rice.jpg', 40, 1),
  (40, 'Extra Virgin Olive Oil', 12.99, 3, 'Premium cold-pressed extra virgin olive oil.', 'Organic', 'olive-oil.jpg', 30, 1),
  (41, 'Moutarde', 83.49, 3, 'Moutarde faite à la perfection', 'Imported', 'moutarde.jpg', 25, 0),
  (42, 'Ramen Noodles', 1.49, 3, 'Perfect wavy little bites', 'Packaged', 'ramen-noodles.jpg', 100, 1),
  (43, 'Black Beans Can', 1.99, 3, 'Organic black beans, ready to eat or cook.', 'Canned', 'black-beans.jpg', 100, 0),
  (44, 'Penne Pasta', 2.49, 3, 'Italian penne pasta made from durum wheat.', 'Packaged', 'penne-pasta.jpg', 80, 1),
  (45, 'Honey 32oz', 8.99, 3, 'Raw unfiltered honey from local beekeepers.', 'Local', 'honey.jpg', 35, 0),
  (46, 'Sea Salt', 3.99, 3, 'Coarse sea salt for cooking and finishing dishes.', 'Packaged', 'sea-salt.jpg', 60, 0),
  (47, 'Canned Tomatoes', 2.79, 3, 'Whole peeled tomatoes in juice, perfect for sauces.', 'Canned', 'canned-tomatoes.jpg', 90, 1),
  (48, 'Quinoa 2lb', 9.99, 3, 'Organic quinoa, complete protein superfood grain.', 'Organic', 'quinoa.jpg', 45, 1),
  (49, 'Peanut Butter', 5.49, 3, 'Natural peanut butter with no added sugar.', 'Natural', 'peanut-butter.jpg', 50, 0),
  (50, 'Ground Coffee', 11.99, 3, 'Medium roast ground coffee beans from Colombia.', 'Imported', 'ground-coffee.jpg', 40, 1),
  (51, 'Vanilla Extract', 6.99, 3, 'Pure vanilla extract for baking and desserts.', 'Natural', 'vanilla-extract.jpg', 30, 0),
  (52, 'Coconut Oil', 9.99, 3, 'Organic virgin coconut oil for cooking and baking.', 'Organic', 'coconut-oil.jpg', 35, 0),
  (53, 'Baking Soda', 1.49, 3, 'Pure baking soda for baking and cleaning.', 'Packaged', 'baking-soda.jpg', 75, 0),
  (54, 'Apple Cider Vinegar', 4.99, 3, 'Organic apple cider vinegar with the mother.', 'Organic', 'apple-cider-vinegar.jpg', 45, 0),
  (55, 'Rolled Oats', 4.49, 3, 'Old-fashioned rolled oats for oatmeal and baking.', 'Whole Grain', 'rolled-oats.jpg', 55, 1),
  (56, 'Chicken Broth', 3.49, 3, 'Low-sodium organic chicken broth for soups.', 'Canned', 'chicken-broth.jpg', 65, 0),
  (57, 'Brown Sugar', 3.99, 3, 'Light brown sugar for baking and sweetening.', 'Packaged', 'brown-sugar.jpg', 50, 0),
  (58, 'Garlic Powder', 2.99, 3, 'Ground garlic powder for seasoning dishes.', 'Packaged', 'garlic-powder.jpg', 70, 0),
  (59, 'Maple Syrup', 12.99, 3, 'Pure Grade A maple syrup from Vermont.', 'Natural', 'maple-syrup.jpg', 25, 1),
  (60, 'Jasmine Rice 5lb', 7.49, 3, 'Premium fragrant jasmine rice for Asian cooking.', 'Organic', 'jasmine-rice.jpg', 40, 0),
  (61, 'Jasmine Rice 5lb', 7.49, 3, 'Long-grain jasmine rice with authentic flavor.', 'Whole Grain', 'jasmine-rice.jpg', 40, 0),
  (62, 'Maple Syrup', 12.99, 3, 'Authentic Vermont maple syrup.', 'Local', 'maple-syrup.jpg', 25, 1);

INSERT INTO shopping_cart (cart_item_id, user_id, product_id, quantity) VALUES
  (1, 3, 8, 1),
  (2, 3, 10, 1);
