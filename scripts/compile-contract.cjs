const fs = require("node:fs");
const path = require("node:path");
const solc = require("solc");

const projectRoot = path.resolve(__dirname, "..");
const contractPath = path.join(projectRoot, "contracts", "CampusVoting.sol");
const source = fs.readFileSync(contractPath, "utf8");

const input = {
  language: "Solidity",
  sources: {
    "CampusVoting.sol": { content: source }
  },
  settings: {
    optimizer: { enabled: false, runs: 200 },
    outputSelection: {
      "*": {
        "*": ["abi", "evm.bytecode.object"]
      }
    }
  }
};

const output = JSON.parse(solc.compile(JSON.stringify(input)));
const errors = output.errors || [];
const fatalErrors = errors.filter((entry) => entry.severity === "error");

for (const entry of errors) {
  const writer = entry.severity === "error" ? console.error : console.warn;
  writer(entry.formattedMessage.trim());
}

if (fatalErrors.length > 0) {
  process.exit(1);
}

const compiledContract = output.contracts["CampusVoting.sol"].CampusVoting;
const artifact = {
  contractName: "CampusVoting",
  abi: compiledContract.abi,
  bytecode: `0x${compiledContract.evm.bytecode.object}`
};

const artifactsDirectory = path.join(projectRoot, "artifacts");
fs.mkdirSync(artifactsDirectory, { recursive: true });
fs.writeFileSync(
  path.join(artifactsDirectory, "CampusVoting.json"),
  `${JSON.stringify(artifact, null, 2)}\n`
);
fs.writeFileSync(
  path.join(projectRoot, "abi", "CampusVoting.json"),
  `${JSON.stringify(compiledContract.abi, null, 2)}\n`
);

console.log("CampusVoting compiled successfully.");
console.log("ABI written to abi/CampusVoting.json.");
console.log("Deployment artifact written to artifacts/CampusVoting.json.");
