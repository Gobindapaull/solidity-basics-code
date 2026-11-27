const fs = require("fs");
const solc = require("solc");

// Read Solidity file
const source = fs.readFileSync("Contract.sol", "utf8");

// Compiler input
const input = {
    language: "Solidity",
    sources: {
        "Contract.sol": {
            content: source
        }
    },
    settings: {
        outputSelection: {
            "*": {
                "*": ["abi", "evm.bytecode"]
            }
        }
    }
};

// Compile
const output = JSON.parse(solc.compile(JSON.stringify(input)));

// Check errors
if (output.errors) {
    console.log(output.errors);
}

// Get contract
const contract = output.contracts["Contract.sol"]["MyContract"];

// Save ABI
fs.writeFileSync("abi.json", JSON.stringify(contract.abi, null, 2));

// Save bytecode
fs.writeFileSync("bytecode.txt", contract.evm.bytecode.object);

console.log("Compilation successful!");
console.log("ABI and Bytecode generated.");
