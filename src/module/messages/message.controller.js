import { Router } from "express";
import * as MS from "./message.service.js"
import * as MV from "./message.validation.js"
import { validation } from "../../middleware/validation.js";
import { authentication } from "../../middleware/authentication.js";
const messageRouter = Router()

messageRouter.post("/send",validation(MV.creatMessageSchema),MS.creatMessage)
messageRouter.get("/send",authentication,MS.tlisMessages)
messageRouter.get("/:id",validation(MV.getMessageSchema),authentication,MS.getMessages)

export default messageRouter