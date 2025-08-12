import joi from "joi"
import { Types } from "mongoose"
export const customId = (value,helper)=>{
    const data = Types.ObjectId.isValid(value)
    return data? value:helper.message("Invalid id")
}

export const generalRules={
    id:joi.string().custom(customId),
    email:joi.string().email({tlds:{allow:false,deny:["gov"]},minDomainSegments:2,maxDomainSegments:2}),
    password:joi.string().min(6).required(),    
} 
