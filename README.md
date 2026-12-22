# 🏥 Medichain: Decentralized EMR System

**Live: [medichain.tech](https://medichain.tech)**

Medichain is a full-stack Web3 Electronic Medical Records (EMR) application deployed on the Ethereum Sepolia Testnet. It empowers patients to own their medical data, grant access to verified doctors, and interact with their health records using an integrated AI assistant.

> **Prototype:** don't use it with real medical data. Patient profiles on the blockchain can be read by anyone.

## ✨ Key Features
* **Role-Based Access Control:** Distinct portals for Admins, Doctors, and Patients managed via smart contracts.
* **Patient Keys:** Each patient gets an `eth-crypto` key pair. Encrypting files before upload is planned.
* **Decentralized Storage:** Files are stored on IPFS via Pinata, and their IDs are recorded on the blockchain.
* **QR Code Integration:** Easily grant or revoke doctor permissions by scanning wallet QR codes via mobile or webcam.
* **AI Portal Assistant:** A Google Gemini-powered chat interface that helps patients navigate their portal and understand their records.

## 🛠️ Tech Stack
* **Frontend:** Next.js (React), Tailwind CSS, Lucide Icons
* **Web3 & Blockchain:** Wagmi, Viem, Alchemy (RPC Provider)
* **Smart Contracts:** Solidity (`0.8.28`), Hardhat, deployed on Sepolia Testnet
* **Storage & Security:** IPFS (Pinata), Eth-Crypto
* **AI Integration:** Google Gemini API (`@google/generative-ai`), Serverless API Routes
* **Hosting:** Vercel

## 📁 Project Structure
```
frontend/   the web app (Next.js)
backend/    the smart contract (Solidity, Hardhat)
```

## 🚀 Quick Start (Local Development)

**1. Clone the repository and install dependencies:**
```bash
git clone https://github.com/raidingrain6/medichain.git
cd medichain/frontend
npm install
```

**2. Set up environment variables.** Create a `.env` file in `frontend/`:
```env
ALCHEMY_SEPOLIA_URL=your_alchemy_rpc_url
PRIVATE_KEY=your_admin_wallet_private_key
GEMINI_API_KEY=your_google_ai_studio_key
PINATA_JWT=your_pinata_token
```

**3. Run the development server:**
```bash
npm run dev
```

## ⛓️ Running the Smart Contract Locally

Needs Node.js 22.18 or newer.

```bash
cd backend
npm install
npx hardhat compile
npx hardhat node
```

Leave that running. In a second terminal, from `backend/`, deploy the contract with sample data:

```bash
node scripts/deploy_standalone.ts
```

## 🔗 Smart Contract
The current Medichain contract is deployed on the Sepolia Testnet at:
[`0xdbc2a48055c087d5417db7fd8f1831c8779f9cec`](https://sepolia.etherscan.io/address/0xdbc2a48055c087d5417db7fd8f1831c8779f9cec)
