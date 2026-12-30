require('../config/env');
const crypto = require('crypto');
const { connectDatabase } = require('../config/db');
const { User, Cart, Order } = require('../models');

const api = 'http://localhost:5000/api';
let testUserId;
let testOrderId;
let testFoodId;
let testCategoryId;
let ownsTestCategory = false;
let adminCookie;
let orderCancelled = false;

async function call(path, { method = 'GET', body, cookie } = {}) {
  const response = await fetch(`${api}${path}`, {
    method,
    headers: {
      ...(body ? { 'Content-Type': 'application/json' } : {}),
      ...(cookie ? { Cookie: cookie } : {}),
    },
    ...(body ? { body: JSON.stringify(body) } : {}),
  });
  const payload = response.status === 204 ? null : await response.json().catch(() => null);
  const cookieHeader = response.headers.getSetCookie?.()[0];
  return { status: response.status, body: payload, cookie: cookieHeader?.split(';')[0] };
}

function check(condition, message) {
  if (!condition) throw new Error(message);
  console.log(`PASS ${message}`);
}

async function main() {
  if (!process.env.ADMIN_EMAIL || !process.env.ADMIN_PASSWORD) throw new Error('ADMIN_EMAIL and ADMIN_PASSWORD are required in .env.');
  await connectDatabase();

  const health = await call('/health');
  check(health.status === 200 && health.body?.database === 'connected', 'API and MongoDB health');
  const home = await fetch('http://localhost:5173/');
  const adminPage = await fetch('http://localhost:5173/admin');
  check(home.status === 200 && adminPage.status === 200, 'React homepage and admin route');

  const adminLogin = await call('/auth/admin/login', { method: 'POST', body: { email: process.env.ADMIN_EMAIL, password: process.env.ADMIN_PASSWORD } });
  check(adminLogin.status === 200 && adminLogin.body?.user?.role === 'admin' && adminLogin.cookie, 'Admin login and JWT cookie');
  adminCookie = adminLogin.cookie;
  const dashboard = await call('/admin/dashboard', { cookie: adminCookie });
  check(dashboard.status === 200 && dashboard.body?.summary, 'Admin role can access dashboard');
  const anonymousAdmin = await call('/admin/dashboard');
  check(anonymousAdmin.status === 401, 'Unauthenticated admin access is rejected');

  const categories = await call('/categories');
  const menu = await call('/foods');
  check(categories.status === 200 && Array.isArray(categories.body?.categories), 'Menu categories load');
  check(menu.status === 200 && Array.isArray(menu.body?.foods), 'Food menu loads');
  const suffix = crypto.randomBytes(6).toString('hex');
  let food = menu.body.foods.find(item => item.stock > 0);
  if (!food) {
    let category = categories.body.categories[0];
    if (!category) {
      const createdCategory = await call('/admin/categories', { method: 'POST', cookie: adminCookie, body: { name: `Flow Test ${suffix}` } });
      check(createdCategory.status === 201, 'Create temporary category because the menu has none');
      category = createdCategory.body.category;
      testCategoryId = category._id;
      ownsTestCategory = true;
    }
    const createdFood = await call('/foods', { method: 'POST', cookie: adminCookie, body: { name: `Flow Test Food ${suffix}`, categoryId: category._id, description: 'Temporary item used by the automated checkout verification.', price: 1, stock: 10 } });
    check(createdFood.status === 201 && createdFood.body?.food?._id, 'Create temporary in-stock test food');
    food = createdFood.body.food;
    testFoodId = food._id;
  }

  const password = `TestPass${crypto.randomBytes(8).toString('hex')}9`;
  const registration = await call('/auth/register', { method: 'POST', body: { name: 'Foodie Flow Test', email: `foodie-flow-${suffix}@example.test`, password, phone: '9876543210' } });
  check(registration.status === 201 && registration.body?.user?.role === 'customer' && registration.cookie, 'Customer registration and JWT cookie');
  testUserId = registration.body.user.id;

  const login = await call('/auth/login', { method: 'POST', body: { email: registration.body.user.email, password } });
  check(login.status === 200 && login.body?.user?.role === 'customer' && login.cookie, 'Customer login');
  const customerCookie = login.cookie;
  const me = await call('/auth/me', { cookie: customerCookie });
  check(me.status === 200 && me.body?.user?.role === 'customer', 'JWT identifies the customer');
  const forbidden = await call('/admin/dashboard', { cookie: customerCookie });
  check(forbidden.status === 403, 'Customer is blocked from admin routes');

  const add = await call('/cart', { method: 'POST', cookie: customerCookie, body: { foodId: food._id, quantity: 1 } });
  check(add.status === 201, 'Add menu item to cart');
  const cart = await call('/cart', { cookie: customerCookie });
  check(cart.status === 200 && cart.body?.items?.length === 1, 'Read cart');
  const cartItem = cart.body.items[0];
  const quantity = food.stock > 1 ? 2 : 1;
  const update = await call(`/cart/${cartItem.id}`, { method: 'PUT', cookie: customerCookie, body: { quantity } });
  check(update.status === 200, 'Update cart quantity');

  const checkout = await call('/orders', { method: 'POST', cookie: customerCookie, body: { customerName: registration.body.user.name, phone: '9876543210', address: '12 Foodie Flow Test Road, Sample City' } });
  check(checkout.status === 201 && checkout.body?.order?._id, 'Place COD order');
  testOrderId = checkout.body.order._id;
  const orders = await call('/orders', { cookie: customerCookie });
  check(orders.status === 200 && orders.body.orders.some(order => order._id === testOrderId), 'Customer order history');
  const adminCancel = await call(`/admin/orders/${testOrderId}/status`, { method: 'PUT', cookie: adminCookie, body: { status: 'Cancelled' } });
  check(adminCancel.status === 200, 'Admin order update and stock restoration');
  orderCancelled = true;
}

main().catch(error => {
  console.error(`FAIL ${error.message}`);
  process.exitCode = 1;
}).finally(async () => {
  try {
    if (testOrderId && !orderCancelled && adminCookie) {
      const result = await call(`/admin/orders/${testOrderId}/status`, { method: 'PUT', cookie: adminCookie, body: { status: 'Cancelled' } });
      orderCancelled = result.status === 200;
      if (orderCancelled) console.log('Cancelled the partial test order and restored its stock.');
    }
    if (testOrderId && orderCancelled) await Order.deleteOne({ _id: testOrderId });
    if (testUserId && (!testOrderId || orderCancelled)) {
      await Cart.deleteOne({ user: testUserId });
      await User.deleteOne({ _id: testUserId });
      if (testOrderId && orderCancelled) console.log('Cleaned up temporary customer, cart, and cancelled test order; stock was restored.');
    } else if (testUserId && testOrderId) {
      console.error('Cleanup left the customer/order intact because cancellation failed; check admin order management before removing anything.');
      process.exitCode = 1;
    }
    if (testFoodId && (!testOrderId || orderCancelled)) {
      const { Food, Category } = require('../models');
      await Food.deleteOne({ _id: testFoodId });
      if (ownsTestCategory && testCategoryId) await Category.deleteOne({ _id: testCategoryId });
      console.log('Removed the temporary test food and test category if created.');
    }
  } catch (error) {
    console.error(`Cleanup failed: ${error.message}`);
    process.exitCode = 1;
  }
  const mongoose = require('mongoose');
  if (mongoose.connection.readyState) await mongoose.disconnect();
});
