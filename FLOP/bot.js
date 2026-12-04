
const { ApiPromise, WsProvider } = require("@polkadot/api");
const { Keyring } = require("@polkadot/keyring");
const { cryptoWaitReady, mnemonicValidate } = require("@polkadot/util-crypto");

require("dotenv").config();

const RPC_URL = process.env.FLOP_RPC;
const SEED_PHRASE = process.env.SEED_PHRASE;

const EXPECTED_GENESIS =
    "0x918abd58fb16306b30ef3886514cfaebffecb4de43e82b6f8ec4795c43cfd800";

let api;
let unsubscribe;
let wallet;
let stopping = false;

function formatFlop(value) {
    const amount = BigInt(value);
    const divisor = 10n ** 18n;

    const whole = amount / divisor;

    const fraction = (amount % divisor)
        .toString()
        .padStart(18, "0")
        .replace(/0+$/, "");

    return fraction ? `${whole}.${fraction}` : whole.toString();
}

async function shutdown() {
    if (stopping) return;

    stopping = true;
    console.log("\nStopping FLOP monitor...");

    try {
        if (unsubscribe) await unsubscribe();
        if (wallet) wallet.lock();
        if (api) await api.disconnect();

        console.log("Disconnected successfully.");
    } catch (error) {
        console.error("Shutdown error:", error.message);
    }

    process.exit(0);
}

async function main() {
    try {
        // Hide only the known RPC decoration warning.
        const originalWarn = console.warn;

        console.warn = (...args) => {
            const message = args.map(String).join(" ");

            if (message.includes("RPC methods not decorated")) {
                return;
            }

            originalWarn.apply(console, args);
        };

        console.log("========== FLOP AUTO WITHDRAW MONITOR ==========");

        // 1. Validate configuration
        if (!RPC_URL || !SEED_PHRASE) {
            throw new Error("Missing FLOP_RPC or SEED_PHRASE in .env");
        }

        // 2. Initialize cryptography
        await cryptoWaitReady();

        if (!mnemonicValidate(SEED_PHRASE.trim())) {
            throw new Error("Invalid seed phrase.");
        }

        // 3. Derive wallet
        const keyring = new Keyring({
            type: "sr25519",
            ss58Format: 42
        });

        wallet = keyring.addFromUri(SEED_PHRASE.trim());

        console.log("\nWallet:", wallet.address);

        // 4. Connect to FLOP
        console.log("\nConnecting to FLOP Testnet...");

        const provider = new WsProvider(RPC_URL);

        api = await ApiPromise.create({ provider });
        await api.isReady;

        // 5. Verify network
        const genesis = api.genesisHash.toHex();

        if (genesis !== EXPECTED_GENESIS) {
            throw new Error("Incorrect network. Stopping.");
        }

        console.log("Network:", (await api.rpc.system.chain()).toString());
        console.log("Genesis verified.");

        // 6. Read initial balance
        const initialAccount = await api.query.system.account(
            wallet.address
        );

        let previousBalance = BigInt(
            initialAccount.data.free.toString()
        );

        console.log("\n========== INITIAL BALANCE ==========");
        console.log("Balance:", formatFlop(previousBalance), "FLOP");

        // 7. Subscribe to continuous balance changes
        console.log("\n========== MONITORING STARTED ==========");
        console.log("Listening for wallet balance changes...");
        console.log("Press Ctrl + C to stop.\n");

        unsubscribe = await api.query.system.account(
            wallet.address,
            (account) => {
                if (stopping) return;

                const currentBalance = BigInt(
                    account.data.free.toString()
                );

                const difference = currentBalance - previousBalance;

                if (difference > 0n) {
                    console.log("\n[+] Balance increased!");
                    console.log("Received increase:",
                        formatFlop(difference), "FLOP");
                } else if (difference < 0n) {
                    console.log("\n[-] Balance decreased!");
                    console.log("Decrease:",
                        formatFlop(-difference), "FLOP");
                }

                if (difference !== 0n) {
                    console.log("Current balance:",
                        formatFlop(currentBalance), "FLOP");
                    console.log("Time:", new Date().toLocaleString());
                }

                previousBalance = currentBalance;
            }
        );

    } catch (error) {
        console.error("\nERROR:", error.message);
        await shutdown();
    }
}

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);

main();


// FLOP Network Auto Withdrawal Bot
// Telegram: @autoboyt
