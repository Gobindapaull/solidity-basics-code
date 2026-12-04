
const { Keyring } = require("@polkadot/keyring");
const {
    cryptoWaitReady,
    mnemonicGenerate
} = require("@polkadot/util-crypto");

async function createWallet() {
    await cryptoWaitReady();

    // Generate a new 12-word seed phrase
    const mnemonic = mnemonicGenerate(12);

    // Create Substrate wallet
    const keyring = new Keyring({
        type: "sr25519",
        ss58Format: 42
    });

    const wallet = keyring.addFromUri(mnemonic);

    console.log("========== FLOP WALLET ==========");
    console.log("Address:", wallet.address);
    console.log("Seed Phrase:", mnemonic);
}

createWallet().catch(console.error);
