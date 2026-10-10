// Sample stall details and menu for the shop details page, until stalls
// and their menus come from Supabase.

export const shopDetails = {
  id: 'f1',
  name: 'SHOP NAME',
  rating: 4.2,
  address: 'Alfonso Uy Building',
  prepTime: '15–20 mins',
  isOpen: true,
}

export const menuItems = [
  { id: 'm1', name: 'Teriyaki Chicken with Rice', price: 150, note: '15 mins prep. • Rice Meals' },
  { id: 'm2', name: 'Honey Butter Chicken with Egg', price: 170, note: '15 mins prep. • Rice Meals' },
  { id: 'm3', name: 'Korean Spicy Cheese Ramyun', price: 150, note: '12 mins prep. • Korean' },
  { id: 'm4', name: 'Meatball with Wonton Soup', price: 120, note: '10 mins prep. • Snacks' },
  { id: 'm5', name: 'Thick-cut Pork Flank', price: 190, note: '20 mins prep. • Korean' },
  { id: 'm6', name: 'Korean Mixed Rice Bowl', price: 150, note: '15 mins prep. • Rice Meals' },
  { id: 'm7', name: 'Kimbap', price: 90, note: '10 mins prep. • Snacks' },
  { id: 'm8', name: 'Mixed Rice Bowl', price: 130, note: '12 mins prep. • Rice Meals' },
  { id: 'm9', name: 'Steamed Rice', price: 30, note: '5 mins prep. • Sides' },
]

// Shared sample detail for every menu item on the food details page;
// name and base price still come from the clicked menu item.
export const foodDetails = {
  description:
    'Seasoned chicken, coated in honey; butter, onion, sesame seeds with fried rice, egg, cucumber, and bell pepper on the side.',
  stock: 13,
  extras: [
    { id: 'extra-egg', label: 'Add extra egg', price: 15 },
    { id: 'extra-rice', label: 'Add extra rice', price: 10 },
  ],
  diningOptions: ['Dine-in', 'Take-out'],
  utensilOptions: ['No utensils', 'With utensils'],
  nutrition: [
    { label: 'Calories', value: '450 kcal' },
    { label: 'Favorites', value: '18 g' },
    { label: 'Carbohydrates', value: '62 g' },
    { label: 'Fats', value: '16 g' },
    { label: 'Sodium', value: '680 mg' },
  ],
}
