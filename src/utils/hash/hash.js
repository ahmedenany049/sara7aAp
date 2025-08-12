import bcrypt from "bcrypt"
export const Hash = ({plainText,SALT_ROUNDS =process.env.SALT_ROUNDS})=>{
    return  bcrypt.hashSync(plainText,Number(SALT_ROUNDS))
}