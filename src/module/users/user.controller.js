import { Router } from "express";
import * as UC from "./user.service.js";
import { authentication } from "../../middleware/authentication.js";
import { validation } from "../../middleware/validation.js";
import * as UV from "./user.validation.js";
import { authorization } from "../../middleware/authorization.js";
import { userRole } from "../../DB/model/user.model.js";
import {allowedExtensions, Multerhost} from "../../middleware/multer.js"
const userRouter = Router()


userRouter.post("/signup",Multerhost({
    customPath: "users/profile",
    customExtensions: [...allowedExtensions.image, ...allowedExtensions.video]})
    .single("images"),
    validation(UV.signUpschema),
    UC.signUp);

userRouter.post("/signin",validation(UV.signInschema),UC.signIn)
userRouter.get("/confirmEmail/:token",UC.confirmEmail)
userRouter.get("/profile",authentication,authorization([userRole.user]),UC.getProfile)
userRouter.post("/sendVerificationCode",UC.sendVerificationCode)
userRouter.post("/confirmcode",UC.confirmCode)
userRouter.post("/logout",authentication,UC.logOut)
userRouter.post("/refreshtoken",UC.refreshToken)
userRouter.patch("/updatepassword",validation(UV.updatePasswordschema),authentication,UC.updatePassword)
userRouter.patch("/forgetpassword",validation(UV.forgetPasswordschema),UC.forgetPassword)
userRouter.patch("/resetpassword",validation(UV.resetPasswordschema),UC.resetPassword)
userRouter.patch("/updateProfile",validation(UV.updateProfileschema),authentication,UC.updateProfile)
userRouter.get("/getprofiledata/:id",UC.getProfileData)
userRouter.post("/loginwithgmail",UC.loginWithGmail)
export default userRouter