import "dotenv/config";
import express from "express";
import cors from "cors";

import connectDB from "./utils/db-con.js";
import monitorPayments from "./service/MonitorProcessPayments.js"

import configRoute from "./routes/configRoute.js"
import orderRoute from "./routes/orderRoute.js"

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(cors());
app.use(express.static("public"))
// routes ........

app.use('/app', configRoute)
app.use('/api/v1', orderRoute)


app.listen(PORT, () => {
    console.log('PG Server Running...');
    connectDB();
    setInterval(monitorPayments, 10 * 1000) // run every 10 sec
});