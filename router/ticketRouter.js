import {CreationTicket,ListTicket,ListTicketAdmin,SupprimerTicket} from "../controllers/ticketController.js"
import express from "express";
import userAuth from "../Middleware/userAuth.js";
import userAdmin from "../Middleware/userAdmin.js"


const TicketRouter= express.Router();
TicketRouter.use(express.json());


TicketRouter.post("/Ticket",userAuth,CreationTicket);
TicketRouter.post("/ListTicket",userAuth,ListTicket);
TicketRouter.get("/ListTicketAdmin",userAdmin,ListTicketAdmin);
TicketRouter.post("/SuppTicket",userAdmin,SupprimerTicket);


export default TicketRouter;