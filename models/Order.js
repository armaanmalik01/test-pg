import mongoose from "mongoose";

const OrderSchema = new mongoose.Schema({
    amount: Number,
    tempAddress: String,
    tempPrivateKey: String,
    status: { type: String, enum: ['PENDING', 'COMPLETED', 'EXPIRED'], default: 'PENDING' },
    txHash: String,
    createdAt: { type: Date, default: Date.now, expires: 3600 } // 1 ghante me delete  expires: 3600 
});

const Order = new mongoose.model("order", OrderSchema);

export default Order;