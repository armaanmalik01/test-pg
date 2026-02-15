import { ethers } from "ethers";
import Order from "../models/Order.js";

const provider = new ethers.JsonRpcProvider(process.env.BSC_RPC_URL);
const USDT_ABI = ["function transfer(address to, uint256 amount) public returns (bool)", "function balanceOf(address account) public view returns (uint256)"];

// Automatic Monitor (Cron Job ya Interval)

async function monitorPayments() {
    const pendingOrders = await Order.find({ status: 'PENDING' });
    for (let order of pendingOrders) {
        // USDT Balance check
        const usdtContract = new ethers.Contract(process.env.USDT_CONTRACT, USDT_ABI, provider);
        const balance = await usdtContract.balanceOf(order.tempAddress);
        
        console.log(`Order Id : ${order._id} Balance : ${balance} `);

        if (balance > 0) {
            // 1. Update status to PAID
            order.status = 'COMPLETED';
            await order.save();
            // 2. Start Fueling & Sweeping Logic
           // await autoSweep(order, balance); 	We maually sweep amount
            // 3. Notify Merchant via Webhook
            // axios.post(user.webhookUrl, { orderId: order._id, status: 'SUCCESS' });
        }
    }
}



async function autoSweep(order, usdtBalance) {
    const provider = new ethers.JsonRpcProvider(process.env.BSC_RPC_URL);

    // 1. Temporary Wallet Setup (Wallet where user paid)
    const tempWallet = new ethers.Wallet(order.tempPrivateKey, provider);

    // 2. Master Wallet Setup (Where money will go)
    // Note: Master wallet se hi gas (BNB) bheja jayega
    const masterWallet = new ethers.Wallet(process.env.MASTER_PRIVATE_KEY, provider);

    try {
        console.log(`Starting Sweep for Order: ${order._id}`);

        // --- STEP 1: CALCULATE & SEND GAS (BNB) ---
        // USDT transfer ke liye approx 0.0005 BNB kaafi hota hai
        const gasAmount = ethers.parseEther("0.0006");

        console.log("Refueling Temporary Wallet with BNB...");
        const fuelTx = await masterWallet.sendTransaction({
            to: tempWallet.address,
            value: gasAmount
        });

        // Wait for BNB to reach Temp Wallet (Critical Step)
        await fuelTx.wait();
        console.log("BNB Refueled successfully.");

        // --- STEP 2: TRANSFER USDT TO MASTER ---
        const usdtContract = new ethers.Contract(
            process.env.USDT_CONTRACT,
            ["function transfer(address to, uint256 amount) public returns (bool)"],
            tempWallet
        );

        console.log("Sweeping USDT to Master Wallet...");
        // Gas limit manually set karna safe rehta hai
        const sweepTx = await usdtContract.transfer(process.env.MASTER_ADDRESS, usdtBalance, {
            gasLimit: 100000
        });

        const receipt = await sweepTx.wait();

        // --- STEP 3: UPDATE DATABASE ---
        order.status = 'COMPLETED';
        order.txHash = receipt.hash;
        await order.save();

        console.log(`Sweep Complete! TX: ${receipt.hash}`);
        return { success: true, txHash: receipt.hash };

    } catch (error) {
        console.error("AutoSweep Failed:", error);

        // Error handling: Status ko 'FAILED' mark karo taaki manual review ho sake
        order.status = 'FAILED';
        await order.save();

        return { success: false, error: error.message };
    }
}


export default monitorPayments;