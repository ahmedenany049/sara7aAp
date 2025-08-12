import path from "path"
import {v2 as cloudinary} from"cloudinary"
import dotenv from "dotenv"
dotenv.config({path:path.resolve("src/config/.env")})
cloudinary.config({
    api_key:process.env.API_KEY,
    api_secret:process.env.API_SECRET,
    cloud_name:process.env.CLOUD_NAME
})

export default cloudinary