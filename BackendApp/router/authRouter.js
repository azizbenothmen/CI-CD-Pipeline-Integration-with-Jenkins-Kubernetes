import {register,login,logout,SendOtP, VerifyEmail,UpdatePassword,SendOtpPassword,VerifyOTPpass, isAuth,isAuthAdmin, SuppUser,Listeuser} from "../controllers/authController.js";
import express from "express";
import  userAuth  from "../Middleware/userAuth.js";
import userAdmin from "../Middleware/userAdmin.js"




const authRouter= express.Router();
authRouter.use(express.json());



authRouter.post("/register",register);
authRouter.post("/login",login);
authRouter.post("/logout",userAuth,logout);
authRouter.post("/OTP/:id",userAuth,SendOtP);
authRouter.post("/Verif",userAuth,VerifyEmail);
authRouter.post("/UpdateP/",UpdatePassword);
authRouter.post("/otppass",SendOtpPassword);
authRouter.post("/otppass/verif",VerifyOTPpass);
authRouter.get("/isAuth",userAuth,isAuth);
authRouter.get("/isAuthAdmin",userAdmin,isAuthAdmin);
authRouter.post("/SuppUser", userAdmin,SuppUser);
authRouter.get("/ListUser", userAdmin,Listeuser);







export default authRouter;