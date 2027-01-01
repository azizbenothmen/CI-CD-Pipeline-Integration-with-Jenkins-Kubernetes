import express from "express";
import ConnectDB from "./config/db.js"
import authRouter from "./router/authRouter.js"
import cookieParser from "cookie-parser";
import cors from "cors";
import TicketRouter from "./router/ticketRouter.js";



const allowedOrigins=['http://localhost:5173'] 
const app=express();
app.use(cors({
  origin: allowedOrigins,
  credentials: true
}));



app.use(express.json());
app.use(cookieParser());
ConnectDB()
.then(()=>{
    app.listen(5000,()=>{
    console.log("SERVEUR SUR 5000");
})
});

app.use("/api/auth",authRouter);
app.use("/api",TicketRouter);





