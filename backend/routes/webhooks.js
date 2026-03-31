import Stripe from "stripe";
import Transaction from "../models/Transaction.js";
import User from "../models/User.js";

export const stripeWebhooks = async (req, res) => {
    const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
    const sig = req.headers["stripe-signature"];

    let event;

    try {
        event = stripe.webhooks.constructEvent(req.body, sig, process.env.STRIPE_WEBHOOK_SECRET);
    } catch (error) {
        return res.status(400).send(`Webhook Error: ${error.message}`);
    }

    try {
        switch (event.type) {
            case "payment_intent.succeeded": {
                const paymentIntent = event.data.object;
                const sessionList = await stripe.checkout.sessions.list({
                    payment_intent: paymentIntent.id,
                });

                const session = sessionList.data[0];
                const { transactionId } = session.metadata;

                if (session.metadata.appId === 'quickgpt') {
                    const transaction = await Transaction.findOne({ _id: transactionId });
                    if (transaction && !transaction.isPaid) {
                        await Transaction.findByIdAndUpdate(transaction._id, { isPaid: true });
                        // Add credits to user account
                        await User.findByIdAndUpdate(transaction.userId, {
                            $inc: { credits: transaction.credits }
                        });
                    }
                }

                break;
            }
            case "payment_intent.payment_failed": {
                const paymentIntent = event.data.object;
                console.log(`Payment failed: ${paymentIntent.id}`);
                break;
            }
            default:
                console.log(`Unhandled event type: ${event.type}`);
        }
    } catch (error) {
        console.error("Webhook handler error:", error);
        return res.status(500).json({ error: error.message });
    }

    res.json({ received: true });
};
