const Razorpay = require('razorpay');

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { RAZORPAY_KEY_ID, RAZORPAY_SECRET } = process.env;
  if (!RAZORPAY_KEY_ID || !RAZORPAY_SECRET) {
    console.error('Razorpay environment variables are not configured.');
    return res.status(500).json({ error: 'Payment gateway is not configured.' });
  }

  const amount = Number(req.body?.amount);
  const amountInPaise = Math.round(amount * 100);
  if (!Number.isFinite(amount) || amount <= 0 || !Number.isSafeInteger(amountInPaise)) {
    return res.status(400).json({ error: 'A valid positive order amount is required.' });
  }

  try {
    const rzp = new Razorpay({
      key_id: RAZORPAY_KEY_ID,
      key_secret: RAZORPAY_SECRET
    });
    const order = await rzp.orders.create({
      amount: amountInPaise,
      currency: "INR",
      receipt: `receipt_${Date.now()}`
    });

    return res.status(200).json({
      orderId: order.id, 
      keyId: RAZORPAY_KEY_ID
    });
  } catch (error) {
    console.error('Razorpay order creation failed:', error);
    return res.status(502).json({ error: 'Payment gateway could not create an order.' });
  }
};