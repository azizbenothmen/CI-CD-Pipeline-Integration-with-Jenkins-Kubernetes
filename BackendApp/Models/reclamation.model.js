import mongoose from "mongoose";



const reclamationSchema= new mongoose.Schema({
    email :{
        type: String,
        required: true
    },
    typeR:{
        type: String,
        required: true
    },
    Categorie:{
        type : String , 
        required: true
    },
    Urgence: {
        type : String , 
        required: true
    },
    Titre : {
        type : String , 
        required : true
    },
    Description : {
        type : String , 
        required : true 
    },
    dateCreation: {
    type: Date,
    default: Date.now 
  }
  
})

const ticket= mongoose.model("reclamation",reclamationSchema);
export default ticket;