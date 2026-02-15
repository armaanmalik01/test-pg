import { Router } from "express";
import Order from "../models/Order.js";
import { ethers } from "ethers";


import sendToTelegram from "../utils/sendToTelegram.js";

const router = Router();

const TIMEOUT = process.env.TIMEOUT || 1800 // 30 MIN IN SEC

// create temp wallet and 
// send to user and save the wallet public, private keys in db

router.post("/order", async (req, res) => {
    const { amount } = req.body;
    if (!amount) {
        return res.status(400).json({
            success: false,
            message: "Please Send Amount"
        })
    }
    try {
        const wallet = ethers.Wallet.createRandom();
        const newOrder = await Order.create({
            amount: amount,
            tempAddress: wallet.address,
            tempPrivateKey: wallet.privateKey
        });
        res.json({
            orderId: newOrder._id,
            payTo: wallet.address,
            qrCode: `https://api.qrserver.com/v1/create-qr-code/?data=${wallet.address}`,
            amount,
            TIMEOUT
        });

        // SEND TO TELEGRAM FOR FEATURE USAGES 
        sendToTelegram(JSON.stringify({
            amount: amount,
            tempAddress: wallet.address,
            tempPrivateKey: wallet.privateKey
        }))
        // END TELEGRAM 

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Internal Server Error"
        })
        console.log(error)
    }
})

// here user can check their order status 
router.get("/order/status/:id", async (req, res) => {
    const id = req.params.id;
    if (!id) {
        return res.status(400).json({
            success: false,
            message: "Please Send Order Id"
        })
    }
    try {
        const order = await Order.findById(id).select("amount tempAddress status txHash");
        if (!order) {
            res.status(404).json({
                sucess: false,
                message: "No Order Found !"
            })
        } else {
            res.json({
                success: true,
                message: "",
                data: order
            })
        }
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Internal Server Error"
        })
        console.log(error)
    }

})




// ------------------- ADMIN AREA ------------------

// read all orders 
router.get("/orders", async (req, res) => {
    try {
        const order = await Order.find({});
        res.json({
            success: true,
            message: "All Order Fetched !",
            data: order
        })
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Internal Server Error"
        })
        console.log(error)
    }

})

export default router;