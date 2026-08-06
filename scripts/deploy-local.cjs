const fs = require("node:fs");
const path = require("node:path");
const { execFileSync } = require("node:child_process");
const { ContractFactory, JsonRpcProvider } = require("ethers");

const projectRoot = path.resolve(__dirname, "..");
const artifactPath = path.join(projectRoot, "artifacts", "CampusVoting.json");
const deploymentPath = path.join(projectRoot, "deployment.json");

async function main() {
  execFileSync(process.execPath, [path.join(__dirname, "compile-contract.cjs")], {
    stdio: "inherit"
  });

  const artifact = JSON.parse(fs.readFileSync(artifactPath, "utf8"));
  const provider = new JsonRpcProvider("http://127.0.0.1:8545");

  try {
    await provider.getBlockNumber();
  } catch {
    throw new Error(
      "Cannot connect to the local blockchain. Start it first with: npm run chain"
    );
  }

  const signer = await provider.getSigner(0);
  const factory = new ContractFactory(artifact.abi, artifact.bytecode, signer);
  const contract = await factory.deploy();
  await contract.waitForDeployment();

  const address = await contract.getAddress();
  const network = await provider.getNetwork();
  const seedCandidates = process.argv.includes("--empty")
    ? []
    : ["Alizhan", "Abraham", "Trump"];

  for (const candidateName of seedCandidates) {
    const transaction = await contract.addCandidate(candidateName);
    await transaction.wait();
  }

  const deployment = {
    address,
    chainId: Number(network.chainId),
    network: "Hardhat Local",
    deployedAt: new Date().toISOString(),
    seededCandidates: seedCandidates
  };

  fs.writeFileSync(deploymentPath, `${JSON.stringify(deployment, null, 2)}\n`);

  console.log("\nCampusVoting deployed successfully");
  console.log(`Contract address: ${address}`);
  console.log(`Chain ID: ${network.chainId}`);
  console.log(
    seedCandidates.length > 0
      ? `Seeded candidates: ${seedCandidates.join(", ")}`
      : "No candidates were seeded."
  );
  console.log("deployment.json was updated automatically");
}

main().catch((error) => {
  console.error(`Deployment failed: ${error.message}`);
  process.exit(1);
});
