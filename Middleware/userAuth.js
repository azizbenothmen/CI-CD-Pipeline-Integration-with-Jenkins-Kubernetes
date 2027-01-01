import jwt from "jsonwebtoken";

 export  default function  userAuth  (req, res, next)  {
  const  token  = req.cookies.tokenAuth;

  if (!token) {
    return res.status(401).json({ success: false, message: "NON Autorisé" });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    if (!decoded.id) {
      return res.status(401).json({ success: false, message: "Token invalide" });
    }

    req.user = decoded; 
    console.log(req.user);
    next();
  } catch (error) {
    return res.status(401).json({ success: false, message: "Token invalide ou expiré" });
  }
};

//testing the jenkinsFile!






