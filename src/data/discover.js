export const DISCOVER_RECIPES = [
  { id: 'nasi-goreng', image: '/food/discover-01.jpg', name: 'Nasi goreng kampung', cuisine: 'Indonesian', kcal: 520, protein: 18, carbs: 72, fat: 18, grams: 350, minutes: 20, servings: 2, diet: [], ingredients: 'rice, egg, shallot, garlic, kecap manis, chili' },
  { id: 'gado-gado', image: '/food/discover-02.jpg', name: 'Gado-gado', cuisine: 'Indonesian', kcal: 430, protein: 19, carbs: 35, fat: 24, grams: 380, minutes: 30, servings: 3, diet: ['vegetarian'], ingredients: 'tofu, tempe, long beans, cabbage, egg, peanut sauce' },
  { id: 'soto-ayam', image: '/food/discover-03.jpg', name: 'Soto ayam', cuisine: 'Indonesian', kcal: 360, protein: 28, carbs: 31, fat: 14, grams: 450, minutes: 60, servings: 4, diet: [], ingredients: 'chicken, turmeric, lemongrass, glass noodles, bean sprouts' },
  { id: 'tempe-orek', image: '/food/discover-04.jpg', name: 'Tempe orek', cuisine: 'Indonesian', kcal: 290, protein: 17, carbs: 22, fat: 15, grams: 120, minutes: 25, servings: 4, diet: ['vegan', 'vegetarian'], ingredients: 'tempe, kecap manis, chili, garlic, galangal' },
  { id: 'sayur-bening', image: '/food/discover-05.jpg', name: 'Sayur bening bayam', cuisine: 'Indonesian', kcal: 90, protein: 4, carbs: 14, fat: 2, grams: 300, minutes: 15, servings: 4, diet: ['vegan', 'vegetarian'], ingredients: 'spinach, corn, shallot, garlic' },
  { id: 'ayam-bakar', image: '/food/discover-06.jpg', name: 'Ayam bakar madu', cuisine: 'Indonesian', kcal: 410, protein: 35, carbs: 23, fat: 20, grams: 200, minutes: 50, servings: 4, diet: [], ingredients: 'chicken thighs, honey, kecap manis, garlic, lime' },
  { id: 'teriyaki-bowl', image: '/food/discover-07.jpg', name: 'Chicken teriyaki rice bowl', cuisine: 'Japanese', kcal: 560, protein: 34, carbs: 70, fat: 16, grams: 400, minutes: 25, servings: 2, diet: [], ingredients: 'chicken thighs, rice, soy sauce, mirin, broccoli' },
  { id: 'overnight-oats', image: '/food/discover-08.jpg', name: 'Greek yogurt overnight oats', cuisine: 'Breakfast', kcal: 340, protein: 21, carbs: 44, fat: 9, grams: 300, minutes: 5, servings: 1, diet: ['vegetarian'], ingredients: 'oats, greek yogurt, milk, banana, chia' },
  { id: 'lentil-soup', image: '/food/discover-09.jpg', name: 'Lentil vegetable soup', cuisine: 'Vegetarian', kcal: 280, protein: 15, carbs: 42, fat: 6, grams: 400, minutes: 40, servings: 4, diet: ['vegan', 'vegetarian'], ingredients: 'red lentils, carrot, celery, tomato, cumin' },
  { id: 'tuna-pasta', image: '/food/discover-10.jpg', name: 'Tuna pasta salad', cuisine: 'Lunch', kcal: 470, protein: 29, carbs: 57, fat: 14, grams: 300, minutes: 15, servings: 2, diet: [], ingredients: 'pasta, tuna, corn, cucumber, yogurt dressing' },
  { id: 'tofu-stirfry', image: '/food/discover-11.jpg', name: 'Tofu stir-fry', cuisine: 'Vegetarian', kcal: 330, protein: 20, carbs: 24, fat: 17, grams: 300, minutes: 20, servings: 2, diet: ['vegetarian'], ingredients: 'firm tofu, bok choy, bell pepper, garlic, oyster sauce' },
  { id: 'omelette', image: '/food/discover-12.jpg', name: 'Egg and veggie omelette', cuisine: 'Breakfast', kcal: 260, protein: 19, carbs: 3, fat: 19, grams: 180, minutes: 10, servings: 1, diet: ['vegetarian'], ingredients: 'eggs, spinach, tomato, onion, cheese' },
]

export const FILTER_GROUPS = [
  {
    label: 'Diet',
    options: [
      { id: 'vegan', label: 'Vegan', test: (r) => r.diet.includes('vegan') },
      { id: 'vegetarian', label: 'Vegetarian', test: (r) => r.diet.includes('vegetarian') },
    ],
  },
  {
    label: 'Nutrition',
    options: [
      { id: 'high-protein', label: 'High protein', test: (r) => r.protein >= 25 },
      { id: 'light', label: 'Under 400 kcal', test: (r) => r.kcal < 400 },
    ],
  },
  {
    label: 'Cuisine',
    options: [
      { id: 'indonesian', label: 'Indonesian', test: (r) => r.cuisine === 'Indonesian' },
      { id: 'japanese', label: 'Japanese', test: (r) => r.cuisine === 'Japanese' },
    ],
  },
]

export const FILTERS = FILTER_GROUPS.flatMap((g) => g.options)
