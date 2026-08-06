const KNOWN_NETWORKS = new Map([
  [1, "Ethereum Mainnet"],
  [5, "Goerli"],
  [11155111, "Sepolia"],
  [31337, "Hardhat Local"],
  [1337, "Localhost"]
]);

const EXPLORER_URLS = new Map([
  [1, "https://etherscan.io/tx/"],
  [11155111, "https://sepolia.etherscan.io/tx/"]
]);

export function shortenAddress(address, start = 6, end = 4) {
  if (!address || address.length <= start + end) {
    return address || "-";
  }

  return `${address.slice(0, start)}...${address.slice(-end)}`;
}

export function networkLabel(chainId, providerName = "") {
  const numericChainId = Number(chainId);
  const knownName = KNOWN_NETWORKS.get(numericChainId);
  const safeProviderName =
    providerName && providerName !== "unknown" ? providerName : "";

  const name = knownName || safeProviderName || "Unknown network";
  return `${name} (chain ID ${numericChainId})`;
}

export function transactionExplorerUrl(chainId, transactionHash) {
  const baseUrl = EXPLORER_URLS.get(Number(chainId));
  return baseUrl && transactionHash ? `${baseUrl}${transactionHash}` : "";
}

export function normalizeError(error) {
  const rawMessage =
    error?.reason ||
    error?.shortMessage ||
    error?.info?.error?.message ||
    error?.data?.message ||
    error?.message ||
    "Unknown transaction error";

  if (/user rejected|user denied|action_rejected/i.test(rawMessage)) {
    return "Transaction was rejected in MetaMask.";
  }

  const reasonMatch = rawMessage.match(/reason string ['\"]([^'\"]+)['\"]/i);
  if (reasonMatch) {
    return reasonMatch[1];
  }

  const revertedMatch = rawMessage.match(/execution reverted(?::\s*)?([^\n(]*)/i);
  if (revertedMatch?.[1]?.trim()) {
    return revertedMatch[1].trim().replace(/^['\"]|['\"]$/g, "");
  }

  return String(rawMessage)
    .replace(/^Error:\s*/i, "")
    .replace(/\s*\(action=.*$/i, "")
    .trim();
}

export function statusLabel(status) {
  return ["Not started", "Active", "Ended"][Number(status)] || "Unknown";
}

export function isZeroAddress(address) {
  return /^0x0{40}$/i.test(address || "");
}
