import joi from "joi" 
import { userGender } from "../../DB/model/user.model.js"
import { generalRules } from "../../utils/generalRules/index.js"

export const signUpschema={
    body:joi.object({
        name:joi.string().min(3).required(),
        email:generalRules.email.required(),
        age:joi.number().min(16).integer().positive().required(),
        password:generalRules.password.required(),
        cPassword:joi.string().valid(joi.ref("password")).required(),
        gender:joi.string().valid(userGender.male,userGender.female),
        phone:joi.string().pattern(/^(\+201|01|00201)[0125][0-9]{8}$/).required(),
    }).required(),
    file:joi.object({
        size:joi.number().positive().required(),
        path:joi.string().required(),
        filename:joi.string().required(),
        destination:joi.string().required(),
        mimetype:joi.string().required(),
        encoding:joi.string().required(),
        originalname:joi.string().required(),
        fieldname:joi.string().required()
    }).required()
}

export const signInschema={
    body:joi.object({
        email:generalRules.email.required(),
        password:generalRules.password.required(),
    }).required(),
}

export const updatePasswordschema={
    body:joi.object({
        oldPassword:generalRules.password.required(),
        newPassword:generalRules.password.required(),
        cPassword:joi.string().valid(joi.ref("newPassword")).required()
    }).required(),
}

export const forgetPasswordschema ={
        body:joi.object({
        email:generalRules.email.required(),
    }).required(),
}

export const resetPasswordschema ={
        body:joi.object({
        email:generalRules.email.required(),
        otp:joi.string().length(6).required(),
        newPassword:generalRules.password.required(),
        cPassword:joi.string().valid(joi.ref("newPassword")).required()
    }).required(),
}

export const updateProfileschema = {
        body:joi.object({
        name:joi.string().min(3),
        email:generalRules.email,
        age:joi.number().min(16).integer().positive(),
        gender:joi.string().valid(userGender.male,userGender.female),
        phone:joi.string().pattern(/^(\+201|01|00201)[0125][0-9]{8}$/),
    }).required(),
}