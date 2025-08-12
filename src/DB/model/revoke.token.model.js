import mongoose from "mongoose";

const RevokeTokenSchema= new mongoose.Schema({
    tokenId:{
        type:String,
        required:true, 
    },
    expireAt:{
        type:String,
        ref:"User",
        required:true
    }
},{timestamps:true})
const revokTokenModel = mongoose.models.revokToken || mongoose.model("revokToken",RevokeTokenSchema)
export default revokTokenModel