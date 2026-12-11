const test = require('node:test');
const assert = require('node:assert/strict');
const crypto = require('node:crypto');
const path = require('node:path');

const mock = (relative, exports) => {
  const id = require.resolve(path.join(__dirname, '..', relative));
  require.cache[id] = { id, filename: id, loaded: true, exports };
};

// In-memory "database" — a package product (pkg1) bundling two real
// products (compA qty 1, compB qty 2), plus one standalone product (solo1)
// to confirm the non-package path still behaves as before.
let db;
function resetDb() {
  db = {
    pkg1:  { _id: 'pkg1',  isPackage: true, packageItems: [
               { productId: 'compA', qty: 1 },
               { productId: 'compB', qty: 2 },
             ], totalStock: 0 },
    compA: { _id: 'compA', isPackage: false, totalStock: 10 },
    compB: { _id: 'compB', isPackage: false, totalStock: 7 },
    solo1: { _id: 'solo1', isPackage: false, totalStock: 5 },
  };
}

let savedOrder;

mock('models/Order', {
  findOne: async () => ({
    _id: 'order1',
    userId: 'user1',
    payerId: 'rzp_order1',
    paymentStatus: 'pending',
    cartId: 'cart1',
    walletCreditsUsed: 0,
    couponDetails: {},
    cartItems: [
      { productId: 'pkg1',  title: 'Test Combo',  quantity: 2 },
      { productId: 'solo1', title: 'Solo Product', quantity: 3 },
    ],
    save: async function () { savedOrder = { ...this }; },
  }),
});

mock('models/Product', {
  findById: async (id) => {
    const doc = { ...db[id] };
    doc.save = async function () { db[id].totalStock = this.totalStock; };
    return doc;
  },
  findByIdAndUpdate: async (id, update) => {
    const inc = update?.$inc?.totalStock;
    if (typeof inc === 'number') db[id].totalStock += inc;
  },
  find: (query) => ({
    select: () => ({
      lean: async () => {
        const ids = query._id.$in;
        return ids.map((id) => ({ _id: db[id]._id, totalStock: db[id].totalStock }));
      },
    }),
  }),
});

mock('models/Cart', { findByIdAndDelete: async () => {} });
mock('models/User', { findById: async () => ({ walletBalance: 0 }) });
mock('models/Coupon', { findOneAndUpdate: async () => {} });
mock('controllers/shop/referral-controller', { processReferralReward: async () => {} });
mock('helpers/razorpay', { orders: { create: async () => ({ id: 'unused' }) } });

const { capturePayment } = require('../controllers/shop/order-controller');

function response() {
  return { statusCode: 200, status(n) { this.statusCode = n; return this; }, json(data) { this.body = data; return this; } };
}

test('selling a package deducts each linked product\'s real stock and resyncs the package\'s own stock', async () => {
  resetDb();
  process.env.RAZORPAY_KEY_SECRET = 'test-secret';
  const razorpayOrderId = 'rzp_order1';
  const razorpayPaymentId = 'pay_1';
  const razorpaySignature = crypto.createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
    .update(`${razorpayOrderId}|${razorpayPaymentId}`).digest('hex');

  const res = response();
  await capturePayment(
    { user: { id: 'user1' }, body: { razorpayOrderId, razorpayPaymentId, razorpaySignature, orderId: 'order1' } },
    res
  );

  assert.equal(res.statusCode, 200);
  assert.equal(res.body.message, 'Order confirmed');

  // Package ordered qty 2 → compA (qty 1) drops by 1*2=2, compB (qty 2) drops by 2*2=4.
  assert.equal(db.compA.totalStock, 8);
  assert.equal(db.compB.totalStock, 3);
  // Package's own stock resyncs to min(floor(8/1), floor(3/2)) = min(8, 1) = 1.
  assert.equal(db.pkg1.totalStock, 1);

  // Standalone product still just decrements by ordered quantity (3).
  assert.equal(db.solo1.totalStock, 2);

  assert.equal(savedOrder.paymentStatus, 'paid');
  assert.equal(savedOrder.orderStatus, 'confirmed');
});

test('an invalid payment signature is rejected and no stock is touched', async () => {
  resetDb();
  process.env.RAZORPAY_KEY_SECRET = 'test-secret';
  const res = response();
  await capturePayment(
    { user: { id: 'user1' }, body: { razorpayOrderId: 'rzp_order1', razorpayPaymentId: 'pay_1', razorpaySignature: 'forged', orderId: 'order1' } },
    res
  );

  assert.equal(res.statusCode, 400);
  assert.equal(db.compA.totalStock, 10);
  assert.equal(db.compB.totalStock, 7);
  assert.equal(db.pkg1.totalStock, 0);
});
