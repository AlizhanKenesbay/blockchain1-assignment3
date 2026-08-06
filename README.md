# Assignment 3 - Voting dApp Frontend

A browser interface for the `CampusVoting` smart contract from Assignment 2. The project uses plain HTML, basic CSS, JavaScript, Ethers.js, and MetaMask


## Project structure

```text
blockchain1assignment3/
├── abi/CampusVoting.json
├── contracts/CampusVoting.sol
├── scripts/
│   ├── compile-contract.cjs
│   └── deploy-local.cjs
├── src/
│   ├── config.js
│   ├── main.js
│   ├── ui.js
│   ├── styles.css
│   └── utils.js
├── screenshots/README.md
├── deployment.json
├── index.html
├── package.json
└── report.pdf
```

## Requirements

- Node.js 18 or newer.
- MetaMask browser extension.
- Two terminal windows for the local Hardhat option.

## Local run with Hardhat

### 1. Start the local blockchain

In terminal 1:

```bash
npm run chain
```

### 2. Deploy the voting contract

In terminal 2:

```bash
npm run deploy:local
```

For an empty election:

```bash
npm run deploy:local -- --empty
```

### 3. Add the local network to MetaMask

- Network name: `Hardhat Local`
- RPC URL: `http://127.0.0.1:8545`
- Chain ID: `31337`
- Currency symbol: `ETH`

### 4. Start the frontend

```bash
npm run dev
```

## AI usage

Chatgpt was used to help with MetaMask connection and account configuration, code suggestions, readme and report structure