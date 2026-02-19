This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.




# 🏥 Medichain: Decentralized EMR System

Medichain is a full-stack Web3 Electronic Medical Records (EMR) application deployed on the Ethereum Sepolia Testnet. It empowers patients to own their medical data, securely grant access to verified doctors, and interact with their health records using an integrated AI assistant.

## ✨ Key Features
* **Role-Based Access Control:** Distinct portals for Admins, Doctors, and Patients managed securely via smart contracts.
* **Asymmetric Encryption:** Medical records are encrypted using `eth-crypto` before being uploaded to IPFS. Only the patient and authorized doctors hold the private keys to decrypt them.
* **Decentralized Storage:** Files and metadata are stored on IPFS via Pinata, ensuring data immutability.
* **QR Code Integration:** Easily grant or revoke doctor permissions by scanning wallet QR codes via mobile or webcam.
* **AI Portal Assistant:** A Google Gemini-powered chat interface that safely helps patients navigate their portal and understand their authorized records.

## 🛠️ Tech Stack
* **Frontend:** Next.js (React), Tailwind CSS, Lucide Icons
* **Web3 & Blockchain:** Wagmi, Viem, Alchemy (RPC Provider)
* **Smart Contracts:** Solidity (`^0.8.x`), Hardhat, deployed on Sepolia Testnet
* **Storage & Security:** IPFS (Pinata), Eth-Crypto
* **AI Integration:** Google Gemini API (`@google/generative-ai`), Serverless API Routes
* **Hosting:** Vercel

## 🚀 Quick Start (Local Development)

**1. Clone the repository and install dependencies:**
\`\`\`bash
npm install
\`\`\`

**2. Set up Environment Variables:**
Create a `.env` file in the root directory:
\`\`\`env
ALCHEMY_SEPOLIA_URL=your_alchemy_rpc_url
PRIVATE_KEY=your_admin_wallet_private_key
GEMINI_API_KEY=your_google_ai_studio_key
\`\`\`

**3. Run the development server:**
\`\`\`bash
npm run dev
\`\`\`

## 🔗 Smart Contract
The current Medichain contract is deployed on the Sepolia Testnet at:
\`0xdbc2a48055c087d5417db7fd8f1831c8779f9cec\`
