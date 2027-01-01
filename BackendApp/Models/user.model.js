import mongoose from "mongoose";

const userschema= new mongoose.Schema({
    name:{type:String  , required: true},
    email:{type:String  , required: true , unique: true},
    societe:{type: String , required : true},
    password:{type: String  , required: true},
    verifyOtp:{type: String , default:''},
    verifyOtpExpireAt:{type: Number , default:0},
    isAccountVerified:{type: Boolean , default:false},
    resetOtp:{type: String , default:''},
    resetOtpExpireAt:{type: Number , default:0},
    isAdmin:{type:Boolean,default:false },
    dateCreationUser: {
    type: Date,
    default: Date.now 
  }

})

const userModel= mongoose.Model.user || mongoose.model('user',userschema);
export default userModel;


//fixing webhook issue2