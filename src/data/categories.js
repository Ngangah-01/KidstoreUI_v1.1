export const STORE_CATEGORIES = [
  {
    id: 'baby-clothing',
    name: 'Baby Clothing',
    img: '/clothing_avatar.jpg',
    description: 'Onesies, rompers, sleepwear, shoes, and everyday outfits.',
    subcategories: ['Onesies', 'Rompers', 'Sleepwear', 'Outerwear'],
  },
  {
    id: 'nursery-bedding',
    name: 'Nursery & Bedding',
    img: '/nursary_avatar.jpg',
    description: 'Cosy bedding, sleep aids, nursery furniture, and travel gear.',
    subcategories: ['Cribs', 'Sheets', 'Blankets', 'Sleep aids'],
  },
  {
    id: 'feeding-essentials',
    name: 'Feeding Essentials',
    img: '/feeding_avatar.jpg',
    description: 'Bottles, bibs, highchairs, pumps, and weaning essentials.',
    subcategories: ['Bottles', 'Bibs', 'Highchairs', 'Breast pumps'],
  },
  {
    id: 'toys-learning',
    name: 'Toys & Learning',
    img: '/toy_avatar.jpg',
    description: 'Playtime favourites that support discovery and early learning.',
    subcategories: ['Soft toys', 'Puzzles', 'Books', 'Activity gyms'],
  },
  {
    id: 'baby-care',
    name: 'Baby Care',
    img: '/babyCare_avatar.jpg',
    description: 'Bath, skincare, grooming, health, and daily care products.',
    subcategories: ['Bath', 'Skincare', 'Grooming', 'Health'],
  },
];

export const PRODUCT_CATEGORIES = STORE_CATEGORIES.map((category) => category.name);

export function getCategoryById(categoryId) {
  return STORE_CATEGORIES.find((category) => category.id === categoryId);
}
