import checkConnectionDB from "./DB/connectionDB.js"
import messageRouter from "./module/messages/message.controller.js"
import userRouter from "./module/users/user.controller.js"
import cors from "cors"

var whitelist = [process.env.FRONT_ORIGIN,undefined]
var corsOptions = {
    origin: function (origin, callback) {
        if (whitelist.indexOf(origin) !== -1) {
            callback(null, true)
        } else {
            callback(new Error('Not allowed by CORS'))
        }
    }
}

const bootstrab = (app,express)=>{
    app.use("/uploads",express.static("uploads"))
    app.use(cors(corsOptions))
    app.use(express.json())

    checkConnectionDB()

    app.use("/users",userRouter)
    app.use("/messages",messageRouter)
    app.use("{/*demo}",(req,res,next)=>{
        throw new Error(`404 url not found ${req.originalUrl}`,{cause:405})
    })
    app.use((err,req,res,next)=>{
        res.status(err["cause"]||500).json({message:err.message,stack:err.stack,error:err})
    })
}
export default bootstrab