const Razorpay = require('razorpay');

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const keyId = process.env.RAZORPAY_KEY_ID;
  const keySecret = process.env.RAZORPAY_KEY_SECRET || process.env.RAZORPAY_SECRET;
  if (!keyId || !keySecret) {
    console.error('Razorpay environment variables are not configured.');
    return res.status(500).json({ error: 'Payment gateway is not configured.' });
  }

  const amount = Number(req.body?.amount);
  if (!Number.isSafeInteger(amount) || amount < 100) {
    return res.status(400).json({ error: 'Order amount must be at least 100 paise.' });
  }

  try {
    const rzp = new Razorpay({
      key_id: keyId,
      key_secret: keySecret
    });
    const order = await rzp.orders.create({
      amount,
      currency: "INR",
      receipt: `receipt_${Date.now()}`
    });

    return res.status(200).json({
      order_id: order.id,
      amount: order.amount,
      currency: order.currency,
      key_id: keyId
    });
  } catch (error) {
    const statusCode = Number(error?.statusCode) === 401 ? 401 : 500;
    console.error('Razorpay order creation failed:', {
      statusCode: error?.statusCode ?? null,
      code: error?.error?.code ?? null,
      description: error?.error?.description ?? null
    });
    return res.status(statusCode).json({
      error: statusCode === 401
        ? 'Razorpay authentication failed. Check the configured API key pair.'
        : 'Payment gateway could not create an order.'
    });
  }
};