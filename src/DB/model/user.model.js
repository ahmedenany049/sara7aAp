
import mongoose from "mongoose";

export const userGender = {
    male:"male",
    female:"female"
}
export const userRole= {
    user:"user",
    admin:"admin"
}
export const userProviders= {
    system:"system",
    google:"google"
}
const userSchema = new mongoose.Schema({
    verificationCode: String,
    codeExpireAt: Date,
    failedAttempts: { type: Number, default: 0 },
    bannedUntil: Date,
    name:{
        type:String,
        required:true,
        minLength:3,
        lowerCase:true,
        trim:true
    },
    email:{
        type:String,
        required:true,
        unique:[true,"email "],
        trim:true,
        lowerCase:true
    },
    password:{
        type:String,
        required:true,
        // required:function(){
        //     return this.provider==userProviders.system?true:false
        // },
        minLength:6
    },
    phone:{
        type:String,
        trim:true
    },
    gender:{
        type:String,
        enum:Object.values(userGender),
        default:userGender.male
    },
    age:{
        type:Number,
        minLength:18,      
    },
    profileImage:{
        secure_url:{type:String},
        public_id:{type:String}
    },
    confirmed:{
        type:Boolean,
        default:false
    },role:{
        type:String,
        enum:Object.values(userRole),
        default:userRole.user
    },
    otp:String,
    isDeleted:Boolean,
    deletedBy:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"User"
    },
    provider:{
        type:String,
        enum:Object.values(userProviders),
        default:userProviders.system
    }
    
},{
    timestamps:true
})

const userModel = mongoose.models.user || mongoose.model("User",userSchema)
export default userModel