import ticket from "../Models/reclamation.model.js";
import  mongoose from "mongoose";
import dotenv from 'dotenv';
import transporter from "../config/nodemailer.js";
dotenv.config();





export const CreationTicket = async (req, res) => {
  const { email, typeR, Categorie, Urgence, Titre, Description } =
    req.body;
  if (
    !email ||
    !typeR ||
    !Categorie ||
    !Urgence ||
    !Titre ||
    !Description
  ) {
    return res.json({ success: false, message: "Missed Details !!!" });
  }
  try {
    const ticketUser = new ticket({
      email,
      typeR,
      Categorie,
      Urgence,
      Titre,
      Description,
    
    });
    await ticketUser.save();
    const mailOption = {
      from: "user",
      to: "user2",
      subject: `[${req.user.societe}] Probleme`,
      html: `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Nouveau Ticket</title>
</head>
<body style="margin:0; padding:0; background-color:#f4f4f4; font-family:'Segoe UI', Arial, sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background-color:#f4f4f4; padding:30px 0;">
    <tr>
      <td>
        <table cellpadding="0" cellspacing="0" align="center" width="600" style="background-color:#ffffff; border-radius:8px; box-shadow:0 2px 6px rgba(0,0,0,0.1); overflow:hidden;">
          <tr>
            <td style="background-color:#007bff; padding:20px; color:#ffffff; font-size:20px; font-weight:bold;">
              🎫 Nouveau Ticket
            </td>
          </tr>
          <tr>
            <td style="padding:20px; color:#333333; font-size:14px;">
              <table width="100%" cellpadding="0" cellspacing="0" style="line-height:1.6;">
                
                <tr>
                  <td style="font-weight:bold; color:#555555; width:150px;">Email :</td>
                  <td style="color:#333333;">${req.user.email}</td>
                </tr>

                <tr>
                  <td style="font-weight:bold; color:#555555; padding-top:8px;">Type de requête :</td>
                  <td style="color:#333333; padding-top:8px;">${typeR}</td>
                </tr>

                <tr>
                  <td style="font-weight:bold; color:#555555; padding-top:8px;">Catégorie :</td>
                  <td style="color:#333333; padding-top:8px;">${Categorie}</td>
                </tr>

                <tr>
                  <td style="font-weight:bold; color:#555555; padding-top:8px;">Urgence :</td>
                  <td style="padding-top:8px;">
                    <span style="
                      display:inline-block;
                      padding:4px 10px;
                      border-radius:12px;
                      color:#ffffff;
                      font-size:12px;
                      font-weight:bold;
                      background-color:#dc3545">
                      ${Urgence}
                    </span>
                  </td>
                </tr>
                <br>
                <tr>
                  <td style="font-weight:bold; color:#555555; width:150px;">Demandeur :</td>
                  <td style="color:#333333;">${req.user.name}</td>
                </tr>

              </table>

              <hr style="margin:20px 0; border:none; border-top:1px solid #eeeeee;">

              <h3 style="color:#007bff; font-size:16px; margin:0 0 5px 0;">${Titre}</h3>
              <p style="color:#555555; font-size:14px; margin:0; line-height:1.5;">
                ${Description}
              </p>
            </td>
          </tr>
          
          <tr>
            <td style="background-color:#f9f9f9; text-align:center; padding:10px; font-size:11px; color:#999999;">
              Cet email a été généré automatiquement par le système - Ne pas répondre directement.
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>

`
    };
     try{
            await transporter.sendMail(mailOption);
            console.log(req.user.name)
            res.json({success: true , message: "mail envoyé"});

        }catch(error){
            return res.json({success: false, message: error.message});

        }
  } catch (error) {
    return res.json({ success: false, message: error.message });
  }
};


export const ListTicket= async(req,res)=>{
  const {email}=req.body
  try{

    const list=await ticket.find({email});
    return res.json({success:true,message: list})

  }catch(error){
    res.json({success: false , message:error.message});
  }
}

export const ListTicketAdmin=async(req,res)=>{
  try{
    const resultat= await ticket.find({});
    if(!resultat){
      return res.json({success:false, message:"Ticket Not Found"})
    }
    return res.json({success:true,message:resultat})


  }catch(error){
    return res.json({success:false,message:error.message})
  }
}


export const SupprimerTicket=async(req,res)=>{
  const  {email,societe}= req.body;
  try {
    const resultat=await ticket.deleteMany({email});
    if(resultat==0){
      return res.json({success:false,message:"Erreur dans la suppression"})
    }
    return res.json({success:true,message:"Tickets Supprimés"})


  }catch(error){
    return res.json({success:false,message:error.message});
  }
}