// Placeholder content for the vendor pages, until menu items, hours and
// sales come from Supabase.

export const menuCategories = ['Appetizers', 'Mains', 'Pizzas', 'Desserts', 'Drinks']

// Ingredients the vendor ticks off on the item details page, and the
// allergen each one raises on the customer's order.
export const allergenIngredients = [
  { id: 'eggs', label: 'Eggs', allergen: 'egg' },
  { id: 'sesame', label: 'Sesame', allergen: 'sesame' },
  { id: 'soy', label: 'Soy', allergen: 'soy' },
  { id: 'garlic', label: 'Garlic', allergen: 'garlic' },
  { id: 'peanuts', label: 'Peanuts', allergen: 'peanut' },
  { id: 'mushrooms', label: 'Mushrooms', allergen: 'mushroom' },
  { id: 'fish', label: 'Fish', allergen: 'fish' },
  { id: 'milk', label: 'Milk', allergen: 'dairy' },
]

export const allergens = [
  { id: 'egg', label: 'Egg' },
  { id: 'peanut', label: 'Peanut' },
  { id: 'garlic', label: 'Garlic' },
  { id: 'mushroom', label: 'Mushroom' },
  { id: 'fish', label: 'Fish' },
  { id: 'sesame', label: 'Sesame' },
  { id: 'soy', label: 'Soy' },
  { id: 'dairy', label: 'Dairy' },
]

export const menuItems = [
  {
    id: 'fb-201',
    sku: 'FB-201',
    name: 'Classic Margherita Pizza',
    category: 'Pizzas',
    price: 350,
    stock: 7,
    maxStock: 20,
    isAvailable: true,
    description:
      'A classic Italian pizza topped with rich tomato sauce, creamy mozzarella cheese, and fresh basil, finished with a drizzle of olive oil. Simple, fresh and full of authentic Italian flavor.',
    ingredients: 'Flour, Tomato sauce, Mozzarella, Fresh basil, Olive oil, Salt, Garlic.',
    addOns: ['Arugula', 'Green Olives', 'Mushrooms'],
    checkedIngredients: ['garlic', 'milk'],
    allergens: ['garlic', 'dairy'],
  },
  {
    id: 'fb-202',
    sku: 'FB-202',
    name: 'Classic Pepperoni Pizza',
    category: 'Pizzas',
    price: 380,
    stock: 0,
    maxStock: 20,
    isAvailable: false,
    description: 'Tomato sauce, mozzarella and a generous layer of crisp pepperoni slices.',
    ingredients: 'Flour, Tomato sauce, Mozzarella, Pepperoni, Oregano.',
    addOns: ['Extra Cheese', 'Jalapeños'],
    checkedIngredients: ['milk'],
    allergens: ['dairy'],
  },
  {
    id: 'fb-203',
    sku: 'FB-203',
    name: 'Caesar Salad',
    category: 'Appetizers',
    price: 220,
    stock: 25,
    maxStock: 30,
    isAvailable: true,
    description: 'Crisp romaine, parmesan, croutons and our house Caesar dressing.',
    ingredients: 'Romaine lettuce, Parmesan, Croutons, Egg yolk, Anchovies, Garlic, Lemon.',
    addOns: ['Grilled Chicken', 'Bacon Bits'],
    checkedIngredients: ['eggs', 'fish', 'garlic', 'milk'],
    allergens: ['egg', 'fish', 'garlic', 'dairy'],
  },
  {
    id: 'fb-208',
    sku: 'FB-208',
    name: 'Honey Butter Chicken with Egg',
    category: 'Mains',
    price: 165,
    stock: 15,
    maxStock: 40,
    isAvailable: true,
    description: 'Crispy chicken glazed in honey butter sauce, served with garlic rice and a sunny-side-up egg.',
    ingredients:
      'Chicken, Egg, Flour, Cornstarch, Honey, Butter, Garlic, Soy sauce, Salt, Black pepper, Cooking oil, Sesame seeds.',
    addOns: ['Extra Rice', 'Extra Egg'],
    checkedIngredients: ['eggs', 'garlic'],
    allergens: ['egg', 'garlic'],
  },
  {
    id: 'fb-210',
    sku: 'FB-210',
    name: 'Leche Flan',
    category: 'Desserts',
    price: 90,
    stock: 3,
    maxStock: 15,
    isAvailable: true,
    description: 'Silky steamed custard with a golden caramel top.',
    ingredients: 'Egg yolks, Condensed milk, Evaporated milk, Sugar, Vanilla.',
    addOns: [],
    checkedIngredients: ['eggs', 'milk'],
    allergens: ['egg', 'dairy'],
  },
  {
    id: 'fb-215',
    sku: 'FB-215',
    name: 'Iced Calamansi Juice',
    category: 'Drinks',
    price: 60,
    stock: 32,
    maxStock: 50,
    isAvailable: true,
    description: 'Freshly squeezed calamansi with a touch of honey, served over ice.',
    ingredients: 'Calamansi, Honey, Water, Ice.',
    addOns: ['Less Ice', 'No Sugar'],
    checkedIngredients: [],
    allergens: [],
  },
]

export const weekdays = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']

// Times are "HH:MM" (24h), as <input type="time"> reads and writes them.
export const businessHours = weekdays.map((day) => ({
  day,
  isOpen: day !== 'Sunday',
  opensAt: '08:00',
  closesAt: '17:00',
}))

// Dates are "YYYY-MM-DD", as <input type="date"> reads and writes them.
export const closures = [
  { id: 'c1', name: 'Christmas Break', startDate: '2026-12-23', endDate: '2027-01-03' },
  { id: 'c2', name: 'Midterm Week', startDate: '2026-08-10', endDate: '2026-08-14' },
]

export const stall = {
  name: 'T-Resto',
  color: '#DE6E27',
  theme: 'sunset',
  logoUrl: null,
}

export const stallThemes = [
  { id: 'sunset', label: 'Sunset', color: '#DE6E27' },
  { id: 'navy', label: 'Navy', color: '#444776' },
  { id: 'forest', label: 'Forest', color: '#2F7D4F' },
  { id: 'berry', label: 'Berry', color: '#B0346A' },
  { id: 'cocoa', label: 'Cocoa', color: '#7A4B2A' },
]

export const salesToday = {
  total: 124580,
  changePercent: 18,
  byHour: [
    { hour: '7AM', amount: 4200 },
    { hour: '8AM', amount: 9800 },
    { hour: '9AM', amount: 12600 },
    { hour: '10AM', amount: 8400 },
    { hour: '11AM', amount: 15200 },
    { hour: '12PM', amount: 24800 },
    { hour: '1PM', amount: 19600 },
    { hour: '2PM', amount: 10200 },
    { hour: '3PM', amount: 8900 },
    { hour: '4PM', amount: 10880 },
  ],
  waitMinutes: 14,
  // Above this, the wait is flagged as too long.
  waitTargetMinutes: 20,
  activeOrders: 38,
  completedOrders: 112,
  bestSellers: [
    { itemId: 'fb-201', units: 35 },
    { itemId: 'fb-208', units: 28 },
    { itemId: 'fb-203', units: 19 },
  ],
}
