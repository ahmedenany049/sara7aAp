import mongoose from "mongoose";

const tokenSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },
    token: {
        type: String,
        required: true
    },
    expireAt: {
        type: Date,
        required: true
    }
    }, {
        timestamps: true
    });

const tokenModel = mongoose.models.Token || mongoose.model("Token", tokenSchema);
export default tokenModel;
