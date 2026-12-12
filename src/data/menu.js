const categoryDetails = {
  Pizza: {
    group: 'Kitchen',
    image: 'photo-1565299624946-b28f40a0ae38',
    description: 'A freshly baked pizza with a rich base, melted cheese and carefully selected toppings.',
    ingredients: ['Pizza base', 'Tomato sauce', 'Cheese', 'Herbs'],
    customizations: ['Extra cheese', 'Jalapenos', 'Sweet corn'],
  },
  Burgers: {
    group: 'Kitchen',
    image: 'photo-1568901346375-23c9450c58cd',
    description: 'A freshly assembled burger with a soft bun, satisfying filling and crisp vegetables.',
    ingredients: ['Burger bun', 'Filling', 'Lettuce', 'Tomato', 'Sauce'],
    customizations: ['Extra cheese', 'Extra filling', 'No onions'],
  },
  Wraps: {
    group: 'Kitchen',
    image: 'photo-1626700051175-6818013e1d4f',
    description: 'A warm wrap filled with seasoned ingredients, fresh vegetables and cafe sauce.',
    ingredients: ['Flatbread', 'Seasoned filling', 'Vegetables', 'Sauce'],
    customizations: ['Extra sauce', 'Spicy filling', 'No onions'],
  },
  Nachos: {
    group: 'Kitchen',
    image: 'photo-1513456852971-30c0b8199d4d',
    description: 'Crispy tortilla chips served with a bold sauce and flavourful toppings.',
    ingredients: ['Tortilla chips', 'Cheese', 'Tomato salsa', 'Vegetables'],
    customizations: ['Extra cheese', 'Extra salsa', 'No jalapenos'],
  },
  Lays: {
    group: 'Kitchen',
    image: 'photo-1573080496219-bb080dd4f877',
    description: 'A crisp, loaded snack prepared with a savoury cafe-style topping.',
    ingredients: ['Lays', 'Cheese sauce', 'Seasoning'],
    customizations: ['Extra cheese', 'Extra seasoning', 'Mild spice'],
  },
  'Grilled Sandwich': {
    group: 'Kitchen',
    image: 'photo-1528735602780-2552fd46c7af',
    description: 'Golden grilled bread filled with a savoury mix of vegetables, cheese or chicken.',
    ingredients: ['Bread', 'Filling', 'Cheese', 'Herbs'],
    customizations: ['Extra cheese', 'Grilled crisp', 'No capsicum'],
  },
  Starters: {
    group: 'Kitchen',
    image: 'photo-1562967914-608f82629710',
    description: 'A crisp cafe starter prepared for sharing or a quick snack.',
    ingredients: ['Main ingredient', 'Coating', 'Spices', 'Dipping sauce'],
    customizations: ['Extra spicy', 'Mild spice', 'Extra sauce'],
  },
  Soup: {
    group: 'Kitchen',
    image: 'photo-1547592180-85f173990554',
    description: 'A warm, comforting soup simmered with vegetables, herbs and gentle spices.',
    ingredients: ['Stock', 'Vegetables', 'Herbs', 'Spices'],
    customizations: ['Extra herbs', 'No cream', 'Extra pepper'],
  },
  Waffles: {
    group: 'Desserts',
    image: 'photo-1562376552-0d160a2f238d',
    description: 'A golden waffle with a crisp exterior, soft centre and sweet cafe toppings.',
    ingredients: ['Flour', 'Egg', 'Milk', 'Butter', 'Sugar'],
    customizations: ['Chocolate sauce', 'Fresh fruit', 'Extra butter'],
  },
  'Fresh Juice': {
    group: 'Drinks',
    image: 'photo-1600271886742-f049cd451bba',
    description: 'A freshly prepared juice with a bright, fruit-forward flavour.',
    ingredients: ['Fresh fruit', 'Ice', 'Lemon'],
    customizations: ['No ice', 'Less sweet', 'Extra lemon'],
  },
  Milkshakes: {
    group: 'Drinks',
    image: 'photo-1572490122747-3968b75cc699',
    description: 'A creamy chilled milkshake blended until smooth and finished with a light topping.',
    ingredients: ['Milk', 'Ice cream', 'Fruit or flavour', 'Cream'],
    customizations: ['Less sweet', 'Extra cream', 'Chocolate topping'],
  },
  'Thick Shakes': {
    group: 'Drinks',
    image: 'photo-1577805947697-89e18249d767',
    description: 'A rich, thick shake with a dense texture and indulgent cafe flavour.',
    ingredients: ['Milk', 'Ice cream', 'Chocolate or flavour', 'Cream'],
    customizations: ['Extra thick', 'No cream', 'Chocolate chips'],
  },
  'Classic Shakes': {
    group: 'Drinks',
    image: 'photo-1553787499-6f9133860278',
    description: 'A timeless chilled shake made with milk, ice cream and classic flavouring.',
    ingredients: ['Milk', 'Ice cream', 'Classic flavour', 'Sugar'],
    customizations: ['Less sweet', 'Extra ice cream', 'Extra flavour'],
  },
  Mocktails: {
    group: 'Drinks',
    image: 'photo-1546173159-315724a31696',
    description: 'A colourful alcohol-free cooler layered with fruit, herbs and fizz.',
    ingredients: ['Fruit juice', 'Soda', 'Mint', 'Ice'],
    customizations: ['Extra mint', 'No ice', 'Extra fizz'],
  },
  Soda: {
    group: 'Drinks',
    image: 'photo-1600271886742-f049cd451bba',
    description: 'A crisp chilled soda with a fresh citrus finish.',
    ingredients: ['Sparkling water', 'Citrus', 'Ice', 'Sugar syrup'],
    customizations: ['No sugar', 'Extra citrus', 'No ice'],
  },
  Coffee: {
    group: 'Drinks',
    image: 'photo-1509042239860-f550ce710b93',
    description: 'A freshly prepared cafe drink with a smooth, refreshing finish.',
    ingredients: ['Coffee or cocoa', 'Milk', 'Ice or water', 'Sweetener'],
    customizations: ['Less sweet', 'Extra strong', 'No milk'],
  },
  Lassi: {
    group: 'Drinks',
    image: 'photo-1556679343-c7306c1976bc',
    description: 'A cool, creamy yoghurt drink whisked until smooth and lightly sweetened.',
    ingredients: ['Yoghurt', 'Milk', 'Sugar', 'Cardamom'],
    customizations: ['Less sweet', 'No cardamom', 'Extra thick'],
  },
  'Crush Juices': {
    group: 'Drinks',
    image: 'photo-1546173159-315724a31696',
    description: 'A refreshing crushed-fruit drink with a lively texture and chilled finish.',
    ingredients: ['Fresh fruit', 'Crushed ice', 'Sugar syrup'],
    customizations: ['No sugar', 'Extra ice', 'Mint garnish'],
  },
  'Fruit Salad': {
    group: 'Desserts',
    image: 'photo-1490474418585-ba9bad8fd0ea',
    description: 'A refreshing mix of seasonal fruit served chilled with the selected toppings.',
    ingredients: ['Seasonal fruit', 'Lemon', 'Mint'],
    customizations: ['No mint', 'Extra lemon', 'No added sugar'],
  },
}

const menuBoard = {
  Pizza: [
    'Margarita Pizza', 'Mushroom Riot Pizza', 'Paneer Exotica Pizza', 'Veg Supreme Pizza',
    'Classic Chicken Pizza', 'Spicy Chicken Pizza', 'Chicken Tikka Pizza',
    'Chicken Pepperoni Pizza', 'Chicken Supreme Pizza',
  ],
  Burgers: [
    'Classic Veg Burger', 'Paneer Burger', 'Veg Tower Burger', 'Egg Burger',
    'Classic Chicken Burger', 'Crispy Chicken Burger', 'Chicken Tower Burger', 'Spicy Chicken Burger',
  ],
  Wraps: [
    'Cheese Veg Wrap', 'Spicy Paneer Wrap', 'Spicy Corn Wrap', 'Crispy Chicken Wrap',
    'Tandoori Chicken Wrap', 'Spicy Chicken Wrap', 'Egg Cheese Wrap',
  ],
  Nachos: ['Nachos & Salsa', 'Cheesy Nachos', 'Cheesy & Chicken Nachos'],
  Lays: ['Lays Chicken Loaded', 'Lays Cheese Loaded'],
  'Grilled Sandwich': [
    'Garden Veg Sandwich', 'Cheese Veg Sandwich', 'Paneer Tikka Sandwich', 'Mushroom Sandwich',
    'Club Sandwich Veg', 'Cheese Egg Sandwich', 'Chicken Tikka Sandwich',
    'Spicy Chicken Sandwich', 'Club Sandwich Non-Veg',
  ],
  Starters: [
    'Garlic Bread', 'Garlic Bread Chicken', 'French Fries Regular', 'French Fries Large',
    'Peri Peri Fries Regular', 'Peri Peri Fries Large', 'Loaded Cheesy Fries Regular',
    'Loaded Cheesy Fries Large', 'Loaded Chicken Fries', 'Cheese Ball (6 pcs)',
    'Veg Nuggets (6 pcs)', 'Corn & Cheese Nuggets (6 pcs)', 'Smiley (6 pcs)',
    'Veg Lollipop (6 pcs)', 'Paneer Roll (4 pcs)', 'Chicken Nuggets (6 pcs)',
    'Chicken Popcorn (5 pcs)', 'Chicken Popcorn (10 pcs)', 'Chicken Garlic Fingers (5 pcs)',
    'Crispy Chicken (5 pcs)', 'Chicken Wings (5 pcs)', 'Chicken Tenders (5 pcs)',
    'Chicken Lollipop (6 pcs)', 'Chicken Chilli Ball (6 pcs)', 'Onion Rings (6 pcs)',
  ],
  Soup: ['Hot & Sour', 'Sweet Corn', 'Tomato', 'Mushroom', 'Chicken Manchow', 'Chicken Clearlet'],
  Waffles: ['Choco Waffle', 'Rainbow Waffle', 'Caramel Waffle', 'Nutell Waffle'],
  'Fresh Juice': [
    'Watermelon', 'Musk Melon', 'Pineapple', 'Mosambi', 'Grapes', 'Orange',
    'Pomegranate', 'Papaya', 'Lemon', 'Mango Puree', 'Mixed Fruit',
  ],
  Milkshakes: [
    'Kiwi Milkshake', 'Apple Milkshake', 'Pomegranate Milkshake', 'Chikoo Milkshake',
    'Banana Milkshake', 'Mango Milkshake', 'Dragon Fruit Milkshake', 'Fig Milkshake',
    'Strawberry Milkshake', 'Butter Fruit Milkshake', 'Dry Fruit Milkshake',
  ],
  'Thick Shakes': [
    'Double Chocolate', 'Brownie Shake', 'Ferrero Shake', 'Peanut Butter Shake',
    'Caramel Bliz Shake', 'Oreo Shake', 'Choco Crunch Shake', 'Nutella Shake',
    'Snickers Shake', 'Vanilla Shake', 'Butterscotch Shake', 'Strawberry Shake',
    'Blueberry Shake', 'Mango Shake', 'Black Current Shake', 'KitKat Shake',
    'Dairy Milk Shake', '5 Star Shake',
  ],
  'Classic Shakes': ['Butterscotch', 'Vanilla', 'Chocolate', 'Strawberry', 'Pista'],
  Mocktails: ['Green Apple', 'Mojito Lime Mint', 'Blue Lagoon'],
  Soda: ['Sweet Lime Soda', 'Salt Soda', 'Ginger Lime Soda', 'Lime Mint Soda', 'Nanari'],
  Coffee: ['Cold Coffee', 'Hot Chocolate', 'Rose Milk', 'Cold Milo'],
  Lassi: ['Sweet Lassi', 'Salt Lassi', 'Flavoured Lassi'],
  'Crush Juices': [
    'Strawberry', 'Blueberry', 'Pineapple', 'Mango', 'Black Berry', 'Litchi Twist',
    'Green Apple', 'Kiwi',
  ],
  'Fruit Salad': ['Classic (Ice Cream | Honey)', 'Royal (Syrup | Ice Cream | Honey)'],
}

function createMenuItem(name, category, detailCategory = category) {
  const details = categoryDetails[detailCategory]
  return {
    name,
    category,
    group: details.group,
    image: details.image,
    description: details.description,
    ingredients: details.ingredients,
    customizations: details.customizations,
    available: true,
  }
}

export const menuItems = Object.entries(menuBoard).flatMap(([category, names]) =>
  names.map((name) => createMenuItem(name, category)),
)
