# Medichain smart contract

The Solidity contract behind [Medichain](https://github.com/raidingrain6/Meddii), a prototype medical records app where patients control which doctors can add to their records.

**On Sepolia:** [`0xdbc2a48055c087d5417db7fd8f1831c8779f9cec`](https://sepolia.etherscan.io/address/0xdbc2a48055c087d5417db7fd8f1831c8779f9cec)

## Who can do what

| Role | Functions |
|---|---|
| **Admin** (whoever deploys the contract) | `verifyDoctor`, `revokeDoctor` |
| **Patient** | `setProfile`, `grantAccess`, `revokeAccess`, `getMyAuthorizedDoctors` |
| **Verified doctor with the patient's permission** | `addRecord` |
| **Anyone** | `getAllDoctors`, `getAllPatients`, `getPatientProfile`, `getPatientPublicKey`, `getRecords` |

- A patient can only grant access to a doctor the admin has verified.
- Files aren't stored on the chain. Each record holds an IPFS content ID, a filename, a timestamp and the doctor's address.
- Verifying doctors, updating profiles, changing access and adding records all emit events.

## Built with

Solidity 0.8.28, Hardhat 3, viem and TypeScript.

## Run it locally

You need Node.js 22.18 or newer.

```bash
npm install
npx hardhat compile
npx hardhat node
```

Leave that running. In a second terminal, deploy the contract and add sample data:

```bash
node scripts/deploy_standalone.ts
```

The script deploys the contract, verifies a sample doctor, creates a sample patient, grants the doctor access and adds one record. On a fresh local chain the address is `0x5FbDB2315678afecb367f032d93F642f64180aa3`, which is what the web app expects.

The script uses Hardhat's public test accounts. Never use those accounts on a real network.

## Project layout

```
contracts/Medichain.sol         the contract
scripts/deploy_standalone.ts    local deploy and sample data
ignition/modules/Medichain.ts   Hardhat Ignition module
test/Medichain.test.ts          doctor verification test
```

## Current limits

This is a student prototype and hasn't been audited. **Don't use it with real medical data.** Everything in the contract is publicly readable, including patient profiles and medical history. Permissions only control who can add records.
