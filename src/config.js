import deployment from "../deployment.json";

export const CONTRACT_ADDRESS =
  import.meta.env.VITE_CONTRACT_ADDRESS || deployment.address;

export const EXPECTED_CHAIN_ID = Number(
  import.meta.env.VITE_EXPECTED_CHAIN_ID || deployment.chainId || 0
);

export const CONTRACT_NETWORK_NAME = deployment.network || "Configured network";
