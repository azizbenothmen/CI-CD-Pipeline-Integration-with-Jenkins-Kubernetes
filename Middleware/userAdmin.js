import jwt from "jsonwebtoken";

export default function userAdmin(req,res,next){
  const  token  = req.cookies.tokenAuth;

  if (!token) {
    return res.json({ success: false, message: "NON Autorisé" });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    if (!decoded.id || decoded.admin==false) {
      return res.status(401).json({ success: false, message: "Token invalide" });
    }

    req.user = decoded; 
    next();
  } catch (error) {
    return res.status(401).json({ success: false, message: "Token invalide ou expiré" });
  }
  
  

}