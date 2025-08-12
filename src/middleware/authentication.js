import revokTokenModel from "../DB/model/revoke.token.model.js";
import userModel from "../DB/model/user.model.js"
import { verifyToken } from "../utils/index.js"
export const authentication = async(req,res,next)=>{
    const{authorization}=req.headers
    if (!authorization) {
        throw new Error("Authorization header is missing", { cause: 401 });
}
    const[prefix,token]=authorization.split(" ")||[]
    if(!prefix||!token){
        throw new Error("token not exist",{cause:409})
    }
    let signature=""
    if(prefix==process.env.BEARER_USER){
        signature=process.env.ACCESS_TOKEN_USER
    }else if(prefix==process.env.BEARER_ADMIN){
        signature=process.env.ACCESS_TOKEN_ADMIT
    }else{throw new Error("token error",{cause:409})}
    //verify
    const decoded =await verifyToken({token,SIGNATURE:signature})
    if(!decoded){
        throw new Error("invalid token",{cause:409})
    }
    const revoked =await revokTokenModel.findOne({tokenId:decoded.jti})
    if(revoked){
        throw new Error("please log in again",{cause:409})
    }
    const user = await userModel.findOne({email:decoded.email})
    if(!user){
        throw new Error("user not found",{cause:409})
    }
        
    req.user=user
    req.decoded=decoded
    return next()
}
