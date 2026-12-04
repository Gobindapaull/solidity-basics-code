require("dotenv").config();

module.exports = {
    rpc: process.env.FLOP_RPC,
    destination: process.env.DESTINATION_ADDRESS,
    minimumWithdrawal: process.env.MIN_WITHDRAWAL || "0.01"
};
