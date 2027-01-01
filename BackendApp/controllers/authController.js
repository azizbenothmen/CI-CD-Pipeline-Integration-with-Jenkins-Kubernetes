import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import userModel from '../Models/user.model.js';
import transporter from "../config/nodemailer.js";
import  mongoose from "mongoose";
import dotenv from 'dotenv';
import { useState } from 'react';
dotenv.config();


export const register= async (req,res)=>{
    const { name, email, societe, password,isAdmin } = req.body;
    if (!name || !email || !password || !societe) {
      return res
        .status(400)
        .json({ success: false, message: "Missing details" });
    }
    console.log(name,email,societe,password)
    try {
      const existingUser = await userModel.findOne({ email });
      if (existingUser) {
        res.json({ success: false, message: "Existing user" });
      }
  
      const hashedPassword = await bcrypt.hash(password, 10);
      const user = new userModel({
        name,
        email,
        password: hashedPassword,
        societe,
        isAdmin
        
      });
      await user.save();
      

      
      const mailOption = {
        from: "user ",
        to: email,
        subject: "WELCOME!!",
        html: `<div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; border: 1px solid #eee; padding: 20px;">
  <h2 style="color: #2c3e50;">Bienvenue sur notre plateforme ${user.name} ! 🎉</h2>

  <p style="font-size: 16px; color: #333;">
    Merci de vous être inscrit. Vous pouvez maintenant accéder à votre tableau de bord et commencer à utiliser nos services.
  </p>

  <a href="/login"
     style="display: inline-block; margin-top: 20px; padding: 10px 20px; background-color: #3498db; color: white; text-decoration: none; border-radius: 4px;">
    Se connecter
  </a>

  <p style="margin-top: 40px; font-size: 12px; color: #999;">
    Cet e-mail vous a été envoyé automatiquement. Merci de ne pas y répondre.
  </p>
</div>
`,
      };
      try {
        await transporter.sendMail(mailOption);
        res.json({ success: true, message: "mail envoyé" });
      } catch (error) {
        res.json({ success: false, message: error.message });
      }

      return res.json({ success: true, message: "Account created",user: { id: user._id, email,societe }  });
    } catch (error) {
      return res
        .status(400)
        .json({ success: false, message: "Missing details" });
    }
    
}

export const login= async (req,res)=>{
    const {name,email,password}=req.body;
    if(!email||!password){
        return res.json({success: false, message:"Email and Password are required "});
    }
    try{
        const user= await userModel.findOne({email});
        if(!user){
            return res.json({success: false, message:"User Not Found "});

        }
        const isMatch= await bcrypt.compare(password,user.password);
        if(!isMatch){
            return res.json({success: false, message:"Password Incorrect "});
        }
        const token=jwt.sign({id:user._id,email:user.email,societe:user.societe,name:user.name,admin:user.isAdmin},process.env.JWT_SECRET,{expiresIn:'30min'});
        res.cookie('tokenAuth',token,{
            httpOnly: true,
            secure:process.env.NODE_ENV=='production',
            samsite: process.env.NODE_ENV=="production"?
            "none": "strict",
            maxAge:7*24*60*60*1000
             
        });
        if(user.isAdmin==true){
          return res.json({success:true,successAdmin:true})
        }
        return res.json({success:true,successAdmin:false,message:name,email,token});
    }catch(error){
        return res.json({success: false, message:"Email and Password are required "});
    }


}
export const logout=( req,res)=>{
    try{
        res.clearCookie('tokenAuth',{
            httpOnly: true,
            secure:process.env.NODE_ENV=='production',
            samsite: process.env.NODE_ENV=="production"?
            "none": "strict",
            maxAge:7*24*60*60*1000
             
        })
        return res.json({success:true,message:"logged out"});

    }catch(error){
        return res.json({success:false, message: error.message});

    }

}




export const VerifyEmail=async(req,res)=>{
    const {userId,otp}=req.body;
    
    if(!userId||!otp){
        res.json({success: false , message:"Missing Details"});

    }
    
    try{
        const user= await userModel.findById(userId);
        if(!user){
            res.json({success: false , message:"User Not found"});

        }
        if(user.verifyOtp==otp){ // probleme != 
            res.json({success: false, message:` Code incorrect ${user.verifyOtp!=otp}  ${otp} / ${user.verifyOtp}`});
        }
        if(user.verifyOtpExpireAt<Date.now()){
            res.json({success: false, message:" OPT Expired"});

        }
        if(user.isAccountVerified==true){
             res.json({success: false, message:" Mail is verified"});

        }
        
        
        user.isAccountVerified=true;
        user.verifyOtp='';
        user.verifyOtpExpireAt=0;
        await user.save();
        res.json({success: true, message:" Email verified"});



    }catch(error){
        res.json({success: false , message:error.message});


    }
}

export const SendOtP=async(req,res)=>{
    try{
        const {id}=req.params;
        const user=await userModel.findById(id);
        if(user.isAccountVerified==true){
            return res.json({success: false, message:" Mail is verified"});

        }
        
        const otp=Math.floor(10000+Math.random()*90000);
        
        user.verifyOtp=otp;
        user.verifyOtpExpireAt=Date.now()+24*60*60*1000;
        await user.save();

        const MailOption = {
          from: "user",
          to: user.email,
          subject: "Verfication Code",
          html: `<div style="max-width: 600px; margin: auto; font-family: Arial, sans-serif; border: 1px solid #eee; padding: 20px; background-color: #f9f9f9;">
  <h2 style="text-align: center; color: #2c3e50;">🔐 Vérification de votre compte</h2>

  <p style="font-size: 16px; color:#2c3e50;">
    Bonjour <strong>${user.name}</strong>,<br><br>
    Voici votre code de vérification (OTP). Il est valable pendant <strong>10 minutes</strong>.
  </p>

  <div style="text-align: center; margin: 30px 0;">
    <span style="display: inline-block; font-size: 32px; letter-spacing: 8px; padding: 10px 20px; background-color: #ffffff; border: 2px dashed #3498db; border-radius: 8px; color: #3498db;">
      ${otp}
    </span>
  </div>

  <p style="font-size: 14px; color: #777;">
    Si vous n’avez pas demandé ce code, ignorez simplement cet e-mail.
  </p>

  <p style="font-size: 12px; color: #bbb; text-align: center; margin-top: 40px;">
    © 2025 Opt. Tous droits réservés.
  </p>
</div>
`,
        };
        try{

            await transporter.sendMail(MailOption);
            res.json({success: true , message: "mail envoyé"});

        }catch(error){
            res.json({success: false, message: error.message});

        }

    }catch(error){
        res.json({success:false, message:error.message});
    }
}


export const UpdatePassword= async(req,res)=>{
    const {email,Password} =req.body ;
    const user= await userModel.findOne({email});
    if(!user){
        res.json({success:false, message:"User Not Found "});
    }
    try{
        const hashedPassword= await bcrypt.hash(Password,10);
        user.password=hashedPassword;
        await user.save();
        res.json({success:true,message:"Password Modifié"});
    }catch(error){
        res.json({success:false, message:error.message});

    }



}


export const SendOtpPassword=async(req,res)=>{
    try{
        const {email}=req.body;
        const user = await userModel.findOne({ email });
        if (!user) {
          return res.json({ message: "User Not Found!" });
        }
        
        const otp=Math.floor(10000+Math.random()*90000); 
        user.resetOtp=otp;
        await user.save();


        const MailOption = {
          from: "user",
          to: user.email,
          subject: "Reset Code ",
          html: `<div style="max-width: 600px; margin: auto; font-family: Arial, sans-serif; border: 1px solid #eee; padding: 20px; background-color: #f9f9f9;">
  <h2 style="text-align: center; color: #2c3e50;">🔐 Rest Password</h2>

  <p style="font-size: 16px; color:#2c3e50;">
    Bonjour <strong>${user.name}</strong>,<br><br>
    Voici votre code  (OTP). Il est valable pendant <strong>10 minutes</strong>.
  </p>

  <div style="text-align: center; margin: 30px 0;">
    <span style="display: inline-block; font-size: 32px; letter-spacing: 8px; padding: 10px 20px; background-color: #ffffff; border: 2px dashed #3498db; border-radius: 8px; color: #3498db;">
      ${otp}
    </span>
  </div>

  <p style="font-size: 14px; color: #777;">
    Si vous n’avez pas demandé ce code, ignorez simplement cet e-mail.
  </p>

  <p style="font-size: 12px; color: #bbb; text-align: center; margin-top: 40px;">
    © 2025 Opt. Tous droits réservés.
  </p>
</div>
`,
        };
        try{

            await transporter.sendMail(MailOption);
            res.json({success: true , message: "mail envoyé"});

        }catch(error){
            res.json({success: false, message: error.message});

        }

    }catch(error){
        res.json({success:false, message:error.message});
    }

}

export const VerifyOTPpass=async (req,res)=>{
    const {otp,email}=req.body;
    if(!otp){
        return res.json({})
    }
    try{
        const user= await userModel.findOne({email});
        if(!user){
            res.json({success: false, message:"User Not Found"});
        }
        if(user.resetOtp==otp){
            res.json({success:true, message:"Confirmé"});
            
        }
         if(user.resetOtp!=otp){
            res.json({success:false, message:"OTP INCORRECT"});
            
        }
    

    }catch(error){
        res.json({success:false, message: error.message});
    }
}



export const isAuth=async (req,res)=>{
    res.json({
        success: true,
        user: req.user
    }
    );

}
export const isAuthAdmin=async (req,res)=>{
    res.json({
        success: true,
        user: req.user
    }
    );

}




export const SuppUser = async (req, res) => {
  const { email, societe } = req.body;

  try {
    const resultat = await userModel.deleteOne({ email, societe });

    if (resultat.deletedCount === 0) {
      return res.json({ success: false, message: "User Not Found" });
    }

    return res.json({ success: true, message: "User Deleted" });
  } catch (error) {
    return res.json({ success: false, message: error.message });
  }
};

export const Listeuser= async(req,res)=>{
   try{
              const liste= await userModel.find({});
              return res.status(200).json({success: true , message: liste});
      
          }catch(error){
            return res.json({success: false , message: error.message});
          }


}




//testingggggg