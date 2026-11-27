require("dotenv").config();
const fs = require("fs");
const { ethers } = require("ethers");

// Read ABI and Bytecode
const abi = JSON.parse(fs.readFileSync("abi.json", "utf8"));
const bytecode = "0x" + fs.readFileSync("bytecode.txt", "utf8").trim();

// Connect to Sepolia
const provider = new ethers.JsonRpcProvider(process.env.RPC_URL);

// Wallet
const wallet = new ethers.Wallet(
    process.env.PRIVATE_KEY,
    provider
);

async function main() {
    // Create ContractFactory
    const factory = new ethers.ContractFactory(
        abi,
        bytecode,
        wallet
    );

    console.log("Deploying contract...");

    // Deploy contract
    const contract = await factory.deploy();

    // Transaction hash
    const tx = contract.deploymentTransaction();

    console.log("Transaction Hash:", tx.hash);

    // Wait for deployment
    await contract.waitForDeployment();

    // Contract address
    const address = await contract.getAddress();

    console.log("Contract Address:", address);
    console.log("Deployment successful!");
}

main()
