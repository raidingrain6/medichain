# Medichain

**Medical records that the patient controls.** Medichain is a prototype electronic medical records app built on an Ethereum smart contract. Patients decide which doctors can add to their records, and every change of access is written to the chain.

This repo is the web app. The smart contract is in [Meddii-backend](https://github.com/raidingrain6/Meddii-backend).

## What each person can do

| Portal | What it does |
|---|---|
| **Admin** (`/admin`) | Verify doctors, revoke them, and see all doctors and patients |
| **Doctor** (`/doctor`) | Look up a patient by wallet address or QR code, view their profile and history, and upload records once the patient has granted access |
| **Patient** (`/patient`) | Create a profile, grant or revoke a doctor's access by address or QR code, and view records |

There are no passwords. You connect a wallet such as MetaMask, and the contract decides what that wallet can do.

## How it works

1. The admin verifies a doctor's wallet address.
2. The patient creates a profile and grants that doctor access.
3. The doctor uploads a file. It goes to IPFS through Pinata, and its content ID is saved in the contract.
4. The patient can revoke access at any time, which stops that doctor adding new records.

## Built with

- **App:** Next.js 16, React 19, TypeScript, Tailwind CSS 4
- **Blockchain:** wagmi, viem, Solidity
- **Storage:** IPFS through Pinata
- **Other:** eth-crypto (patient keys), qrcode.react and @yudiel/react-qr-scanner (QR codes)

## Run it locally

You need Node.js 22.18 or newer, the MetaMask browser extension, and a Pinata account for file uploads.

**1. Start the contract.** Follow the [Meddii-backend](https://github.com/raidingrain6/Meddii-backend#run-it-locally) steps to start a local chain, deploy the contract and add sample data.

**2. Point the app at your chain.** In `src/utils/config.ts`, set both `rpcUrls` to `http://127.0.0.1:8545`. To test from a phone, use your computer's local network address instead. If your contract address is different, update `CONTRACT_ADDRESS` in `src/utils/constants.ts`.

**3. Add your Pinata token.** Create a `.env.local` file with your own token. Git ignores this file, so never put the token in the code.

```env
PINATA_JWT=your_pinata_jwt
```

**4. Start the app:**

```bash
npm install
npm run dev
```

Open http://localhost:3000, then connect MetaMask to the local network (chain ID `31337`).

## Current limits

This is a student prototype. **Don't use it with real medical data.**

- Uploaded files are not encrypted yet. The app creates a key pair for each patient and can decrypt encrypted records, but the upload step doesn't encrypt them.
- Profiles, including medical history, are stored in plain text on the chain, where anyone can read them. Access rules control who can add records, not who can read them.
- Patient keys are kept in the browser's local storage, so clearing it loses them.
