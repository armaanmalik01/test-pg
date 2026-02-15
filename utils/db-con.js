import mongoose from "mongoose";

export default function connectDB() {
    mongoose.connect(process.env.DB_URL).then((con)=> {
        console.log("DataBase Connected !");
    }).catch((error) =>{
        console.log(error.message);
        process.exit(1);
    })
}