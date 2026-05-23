import Razorpay from 'razorpay';
import crypto from 'crypto';
import User from '../models/User.js';

// @desc    Initialize a Razorpay order
// @route   POST /api/payment/create-order
// @access  Private
export const createOrder = async (req, res, next) => {
    try {
        const { planId, isAnnual } = req.body;
        
        // Exact mapping from frontend PricingSection.jsx (in whole dollars, we'll convert to cents)
        const pricing = {
            pro: { monthly: 12, annual: 9 },
            team: { monthly: 28, annual: 22 }
        };

        if (!pricing[planId]) {
            return res.status(400).json({ success: false, message: 'Invalid plan selected' });
        }

        // Calculate total amount in cents
        // For annual: (Price * 12) * 100
        // For monthly: Price * 100
        const totalDollars = isAnnual ? (pricing[planId].annual * 12) : pricing[planId].monthly;
        const amountInSmallestUnit = totalDollars * 100; 

        // Initialize Native SDK
        const instance = new Razorpay({
            key_id: process.env.RAZORPAY_KEY_ID || 'dummy',
            key_secret: process.env.RAZORPAY_KEY_SECRET || 'dummy',
        });

        const options = {
            amount: amountInSmallestUnit,
            currency: 'USD',
            receipt: `rcpt_${req.user._id.toString().substring(0,8)}_${Date.now()}`
        };

        const order = await instance.orders.create(options);
        
        res.status(200).json({ success: true, order });
    } catch (error) {
        // Handle instances where Razorpay lacks keys or fails gracefully
        console.error("Razorpay Subsystem Error:", error);
        res.status(500).json({ success: false, message: 'Transaction engine failed to initialize.' });
    }
};

// @desc    Verify Razorpay secure signature and upgrade account
// @route   POST /api/payment/verify
// @access  Private
export const verifyPayment = async (req, res, next) => {
    try {
        const { razorpay_order_id, razorpay_payment_id, razorpay_signature, planId } = req.body;

        if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
            return res.status(400).json({ success: false, message: 'Missing critical security parameters' });
        }

        const sign = razorpay_order_id + "|" + razorpay_payment_id;
        const expectedSign = crypto
            .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET || 'dummy')
            .update(sign.toString())
            .digest("hex");

        if (razorpay_signature === expectedSign) {
            // Cryptographic lock matched. Mutate the user schema permanently.
            const user = await User.findByIdAndUpdate(
                req.user._id, 
                { plan: planId }, 
                { new: true, runValidators: true }
            );

            // Strip sensitive hash info before returning to client (standard practice)
            user.password = undefined;

            res.status(200).json({ 
                success: true, 
                message: "Security signature authenticated. System architecture upgraded.", 
                user 
            });
        } else {
            res.status(400).json({ success: false, message: "Hostile transaction detected. Invalid signature hash." });
        }
    } catch (error) {
        next(error);
    }
};
