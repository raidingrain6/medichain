import { http, createConfig } from 'wagmi'
import { hardhat } from 'wagmi/chains'
import { injected } from 'wagmi/connectors'

// --- 1. DEFINE CUSTOM NETWORK ---
// This tells the app to look at your specific IP address
const myLocalChain = {
  ...hardhat, // Copy standard Hardhat settings (Chain ID 31337, ETH symbol, etc)
  id: 31337,
  name: 'My Local Network',
  rpcUrls: {
    default: { http: ['http://192.168.100.35:8545'] },
    public:  { http: ['http://192.168.100.35:8545'] },
  },
} as const

// --- 2. CREATE CONFIG ---
export const config = createConfig({
  chains: [myLocalChain],
  connectors: [
    injected(), // This enables MetaMask
  ],
  transports: {
    // This tells Wagmi to use the URL we defined above
    [myLocalChain.id]: http(), 
  },
})