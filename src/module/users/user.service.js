import userModel, { userProviders, userRole } from "../../DB/model/user.model.js";
import { sendEmail } from "../../service/sendEmail.js";
import { customAlphabet, nanoid } from "nanoid" 
import { generateToken,verifyToken,encrypt,decrypt,Hash ,compare,eventEmitter } from "../../utils/index.js";
import revokTokenModel from "../../DB/model/revoke.token.model.js";
import { auth, OAuth2Client } from 'google-auth-library';
import Cloudinary from "../../utils/cloudinary/index.js";



//=================sign up==================
export const signUp = async (req,res,next)=>{

        const {password,name,email,phone,age,gender}=req.body;
        if(!req?.file){
            throw new Error("file is required")
        }
        const {secure_url,public_id} = await Cloudinary.uploader.upload(req?.file?.path,{
            folder:"sarahaApp",
            //public_id:"saraha",
            use_filename:true,
            unique_filename:false,
            resource_type:"auto"
        })

        // // check email
        if(await userModel.findOne({email})){
            throw new Error("email already exist",{cause:404})
        }
        // //hash password       
        const hash =await Hash({plainText:password,SALT_ROUNDS:process.env.SALT_ROUNDS})
        // // encrypt phone 
        const encryptPhone =await encrypt({plainText:phone,SECRET_KEY:process.env.SECRET_KEY})
        eventEmitter.emit("sendEmail",{email})

        const user = await userModel.create( {password:hash,
            name,email,phone:encryptPhone,
            age,gender,
            profileImage:{secure_url,public_id}})
            await user.save()
        return res.status(200).json({message:"welcome",user})
}

//==============confirm email======================
export const confirmEmail = async(req,res,next)=>{

    const {token}=req.params
    if(!token){
        throw new Error("token not found",{cause:404})
    }
    const decoded =await verifyToken({token,SIGNATURE:process.env.SIGNATURE})

        if(!decoded?.email){
            throw new Error("invalid token",{cause:404})
        }
        user = await userModel.findOne({
            email:decoded.email,
            confirmed : false
        })
        if(!user){
            throw new Error("user not found",{cause:404})
        }
        user.confirmed=true
        await user.save()
        return res.status(200).json({message:"success"})
}

//==============sign in============================

export const signIn = async(req,res,next)=>{

        const {email,password}=req.body
        //check email
        const user = await userModel.findOne({email,confirmed:true})
        if(!user){
            throw new Error("user not found or not confirmed",{cause:404})
        }
        //compare password
        const match =await compare({plainText:password,cipherText:user.password})
        if(!match){
            throw new Error("Wrong password",{cause:404})
        }

        //creat token
        const access_token =await generateToken({
            payload:{id:user._id,email:user.email},
            SIGNATURE:user?.role==userRole.user?process.env.ACCESS_TOKEN_USER:process.env.ACCESS_TOKEN_ADMIN,
            options:{expiresIn:60*60,jwtid:nanoid()}})
        
        const refresh_token=await generateToken({
            payload:{id:user._id,email:user.email},
            SIGNATURE:user?.role==userRole.user?process.env.REFRESH_TOKEN_USER:process.env.REFRESH_TOKEN_ADMIN,
            options:{expiresIn:"1y",jwtid:nanoid()}})
        return res.status(200).json({message:"welcome",access_token,refresh_token})
}


//=================get==============================
export const getProfile = async(req,res,next)=>{
        //decrypt
        const phone =await decrypt({cipherText:req.user.phone,SECRET_KEY:process.env.SECRET_KEY})
        req.user.phone=phone
        if(!phone){
            throw new Error("Decryption failed",{cause:404})
        }
        return res.status(200).json({message:"welcome",user:req.user})
}

//==================================================
export const sendVerificationCode = async (req, res) => {

        const { email } = req.body;
        const user = await userModel.findOne({ email });
        if (!user) {
            throw new Error("user not found",{cause:404})
        }
        if (user.bannedUntil && user.bannedUntil > Date.now()) {
            throw new Error("The validity period has expired",{cause:404})
        }
        const code = nanoid(6);
        const expire = new Date(Date.now() + 2 * 60 * 1000); 
        user.verificationCode = code;
        user.codeExpireAt = expire;
        user.failedAttempts = 0;
        user.bannedUntil = null;
        await user.save();
        await sendEmail({
            to: user.email,
            subject: "Verify your email",
            html: `<h2>Your verification code is: ${code}</h2>`,
        });
        return res.status(200).json({ message: "Verification code sent" });
};

//==================================================
export const confirmCode = async (req, res) => {  
        const { email, code } = req.body;
        const user = await userModel.findOne({ email });
        if (!user) {
            throw new Error("user not found",{cause:404})
        }
        if (user.bannedUntil && user.bannedUntil > Date.now()) {
            throw new Error ("Banned temporarily. Try later",{cause:404})
        }
        if (!user.codeExpireAt || user.codeExpireAt < Date.now()) {
            throw new Error ("Code expired",{cause:404})
        }
        if (user.verificationCode !== code) {
            user.failedAttempts += 1;
            user.bannedUntil = new Date(Date.now() + 5 * 60 * 1000); 
            if (user.failedAttempts >= 5) {
                user.failedAttempts = 0;
            }
            await user.save();
            throw new Error ("Invalid code" ,{cause:404}) 
        }
        user.Confirmed = true;
        user.verificationCode = null;
        user.failedAttempts = 0;
        user.codeExpireAt = null;
        user.bannedUntil = null;
        await user.save();
        return res.status(200).json({ message: "Email confirmed successfully" });
    
};


//====================log out=======================
export const logOut = async(req,res,next)=>{
    const revokToken = await revokTokenModel.create({
        tokenId:req.decoded.jti,
        expireAt:req.decoded.exp
    })
    if(!revokToken){
        throw new Error("error")}
}

//===============refresh token======================
export const refreshToken = async(req,res,next)=>{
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
        signature=process.env.REFRESH_TOKEN_USER
    }else if(prefix==process.env.BEARER_ADMIN){
        signature=process.env.REFRESH_TOKEN_ADMIN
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
    const access_token =await generateToken({
        payload:{id:user._id,email:user.email},
        SIGNATURE:user?.role==userRole.user?process.env.ACCESS_TOKEN_USER:process.env.ACCESS_TOKEN_ADMIN,
        options:{expiresIn:60*60,jwtid:nanoid()}})
        
    const refresh_token=await generateToken({
        payload:{id:user._id,email:user.email},
        SIGNATURE:user?.role==userRole.user?process.env.REFRESH_TOKEN_USER:process.env.REFRESH_TOKEN_ADMIN,
        options:{expiresIn:"1y",jwtid:nanoid()}})
        return res.status(200).json({message:"welcome",access_token,refresh_token})
}

//=================updatePassword===================
export const updatePassword= async(req,res,next)=>{
    const {oldPassword,newPassword}=req.body
    if(!compare({plainText:oldPassword,cipherText:req.user.password})){
        throw new Error("invalid password",{cause:409})
    }
    const hash = await Hash({plainText:newPassword})
    req.user.password =hash
    await req.user.save()
    return res.status(200).json({message:"success",user:req.user})
}

//=============forgetpassword=======================
export const forgetPassword= async(req,res,next)=>{
    const {email}=req.body
    const user = await userModel.findOne({email})
    if(!user){
        throw new Error("user not exist",{cause:409})
    }
    const otp= customAlphabet("123456789",6)()
    eventEmitter.emit("forgetPassword",{email,otp})
    user.otp=await Hash({plainText:otp})
    await user.save()
    return res.status(200).json({message:"success",})
} 

//=============resettpassword=======================
export const resetPassword= async(req,res,next)=>{
    const {email,otp,newPassword}=req.body
    const user = await userModel.findOne({email,otp:{$exists:true}})
    if(!user){
        throw new Error("user not exist",{cause:409})
    }
    if(!compare({plainText:otp,cipherText:user?.otp})){
        throw new Error("invalid otp")
    }
    const hash=await Hash({plainText:newPassword})
    await userModel.updateOne({email},{
        password:hash,
        $unset:{otp:""}
    })
    return res.status(200).json({message:"success",})
}

//===============updateprofile=======================
export const updateProfile = async(req,res,next)=>{
    const {age,gender,phone,email,name}=req.body
    if(name)req.user.name =name
    if(gender)req.user.gender =gender
    if(age)req.user.age =age
    if(phone){
        const encryptPhone =await encrypt({plainText:phone,SECRET_KEY:process.env.SECRET_KEY})
        req.user.phone=encryptPhone
    }
    if(email){
        const user = await userModel.findOne({email})
        if(user){
            throw new Error("user already exist",{cause:409})
        }
        eventEmitter.emit("sendEmail",{email})
        req.user.email=email
        req.user.confirmed=false
    }
    await req.user.save()

    return res.status(200).json({message:"success"})
}


//==============getprofiledata=======================
export const getProfileData =async(req,res,next)=>{
    const {id}= req.params
    const user =await userModel.findById(id).select("-password -role -confirmed")
    if(user){
        throw new Error("user not exist")
    }
    return res.status(200).json({message:"success"})
}


//==================loginWithGmail===================
export const loginWithGmail = async(req,res,next)=>{
    const { idToken}=req.body
    const client = new OAuth2Client();
    async function verify() {
    const ticket = await client.verifyIdToken({
        idToken,
        audience: process.env.WEB_CLIENT_ID,
    });
    const payload = ticket.getPayload();
    return payload
}
    const {email,email_verified,picture,name}= await verify()
        // //check email
    let user =await userModel.findOne({email})
    if(!user){
        user = await userModel.create({
            name,
            email,
            confirmed:email_verified,
            image:picture,
            password:nanoid(),
            provider:userProviders.google
        })
    }
    if(user.provider!==userProviders.google){
        throw new Error("pleas login on system")
    }
    //creat token
    const access_token =await generateToken({
            payload:{id:user._id,email:user.email},
            SIGNATURE:user?.role==userRole.user?process.env.ACCESS_TOKEN_USER:process.env.ACCESS_TOKEN_ADMIN,
        options:{expiresIn:60*60,jwtid:nanoid()}})
        
    const refresh_token=await generateToken({
            payload:{id:user._id,email:user.email},
            SIGNATURE:user?.role==userRole.user?process.env.REFRESH_TOKEN_USER:process.env.REFRESH_TOKEN_ADMIN,
        options:{expiresIn:"1y",jwtid:nanoid()}})
    return res.status(200).json({message:"welcome",access_token,refresh_token})
}
