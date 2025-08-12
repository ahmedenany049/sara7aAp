
import cronLib from "node-cron";
import tokenModel from "../../DB/model/token.model.js";


export const deleteExpiredTokensJob = cronLib.schedule("0 0 * * *", async () => {
    const result = await tokenModel.deleteMany({
        expiresAt: { $lte: new Date() },
    });
    if (!result) {
        console.error("Failed to delete expired tokens");
    } else {
        console.log(`${result.deletedCount} expired tokens deleted.`);
    }
});
