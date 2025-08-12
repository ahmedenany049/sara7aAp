import messageModel from "../../DB/model/message.model.js"
import userModel from "../../DB/model/user.model.js"

export const creatMessage= async(req,res,next)=>{
    const{userId,content }= req.body
    const userExist = await userModel.findOne({_id:userId})
    if(!userExist){
        throw new Error("user not exist")
    }
    const message = await messageModel.create({userId,content})
    return res.status(201).json({message:"created success",message})
}

//====================list messages ==================
export const tlisMessages =async(req,res,next)=>{
    const messages = await messageModel.find({userId:req?.user?._id}) 
    return res.status(201).json({message:"success",messages})
} 



export const getMessages =async(req,res,next)=>{
    const {id}=req.params
    const message = await messageModel.findOne({userId:req?.user?._id,_id:id}).populate([
        {
            path:"userId",
            select:"name"
        }
    ]) 
    if(!message){
        throw new Error("message not found")
    }
    return res.status(201).json({message:"success",message})
} 