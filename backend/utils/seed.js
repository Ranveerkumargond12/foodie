require('../config/env');
const { connectDatabase } = require('../config/db');
const { Category, Food } = require('../models');
const slug = s => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const categories = [['Burgers', 'Big, juicy, made for holding with both hands.'], ['Fresh bowls', 'Bright, crisp, feel good bowls.'], ['Pizza', 'A little cheesy, a lot lovely.'], ['Sides', 'The best supporting acts.'], ['Desserts', 'Save room for a sweet ending.']];
const foods = [
  ['Smash & Sizzle', 'Burgers', 'Two crispy edged patties, aged cheddar, house sauce, pickles and a soft toasted bun.', 349, 'photo-1568901346375-23c9450c58cd'],
  ['Garden Party Bowl', 'Fresh bowls', 'Avocado, cucumber, quinoa, greens and lemon tahini dressing.', 289, 'photo-1512621776951-a57141f2eefd'],
  ['Hot Honey Margherita', 'Pizza', 'Mozzarella, basil, tomato and a little hot honey magic.', 399, 'photo-1579751626657-72bc17010498'],
  ['Crispy Golden Fries', 'Sides', 'Skin on fries, sea salt and our roasted garlic dip.', 149, 'photo-1573080496219-bb080dd4f877'],
  ['The Big Crunch', 'Burgers', 'Crispy chicken, crunchy slaw and pickled onion in a buttery bun.', 319, 'photo-1606755962773-d324e0a13086'],
  ['Brownie Goodness', 'Desserts', 'Warm chocolate brownie, soft centre, absolutely no regrets.', 179, 'photo-1606313564200-e75d5e30476c'],
  ['Roasted Rainbow Bowl', 'Fresh bowls', 'Roasted seasonal vegetables, grains, greens and herby yoghurt.', 269, 'photo-1540420773420-3366772f4999'],
  ['Classic Cheese Pizza', 'Pizza', 'Slow tomato sauce, mozzarella and a golden bubbly crust.', 359, 'photo-1513104890138-7c749659a591']
];
async function main() {
  await connectDatabase(); const byName = {};
  for (const [name, description] of categories) byName[name] = await Category.findOneAndUpdate({ slug: slug(name) }, { name, slug: slug(name), description }, { upsert: true, new: true, setDefaultsOnInsert: true });
  for (const [name, catName, description, price, photo] of foods) await Food.findOneAndUpdate({ slug: slug(name) }, { name, category: byName[catName]._id, slug: slug(name), description, price, stock: 30, available: true, featured: ['Smash & Sizzle', 'Garden Party Bowl', 'Hot Honey Margherita'].includes(name), imageUrl: `https://images.unsplash.com/${photo}?auto=format&fit=crop&w=900&q=85` }, { upsert: true, new: true, setDefaultsOnInsert: true });
  console.log('Demo categories and foods are ready.');
}
main().catch(e => { console.error(e.message); process.exitCode = 1; }).finally(async () => { const mongoose = require('mongoose'); if (mongoose.connection.readyState) await mongoose.disconnect(); });
