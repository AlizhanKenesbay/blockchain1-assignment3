import { BrowserProvider, Contract, isAddress } from "ethers";
import abi from "../abi/CampusVoting.json";
import { CONTRACT_ADDRESS, EXPECTED_CHAIN_ID } from "./config.js";
import { isZeroAddress, normalizeError } from "./utils.js";
import {
  candidateName,
  clearCandidateName,
  clearMessage,
  on,
  renderCandidates,
  renderVoting,
  renderWallet,
  renderWinner,
  selectedCandidateId,
  setContractAddress,
  showMessage,
  showTransaction,
  updateButtons
} from "./ui.js";
import "./styles.css";

const state = {
  account: "",
  chainId: 0,
  votingStatus: 0,
  candidateCount: 0,
  hasVoted: false,
  isAdmin: false,
  busy: false
};

let provider;
let readContract;
let writeContract;

async function prepareContracts() {
  provider = new BrowserProvider(window.ethereum);

  const accounts = await provider.send("eth_accounts", []);
  state.account = accounts[0] || "";
  state.chainId = Number((await provider.getNetwork()).chainId);

  readContract = new Contract(CONTRACT_ADDRESS, abi, provider);
  writeContract = state.account
    ? new Contract(CONTRACT_ADDRESS, abi, await provider.getSigner())
    : null;

  renderWallet(state);
}

async function readCandidates() {
  const calls = [];
  for (let id = 0; id < state.candidateCount; id += 1) {
    calls.push(readContract.getCandidate(id));
  }
  return Promise.all(calls);
}

async function refresh() {
  if (EXPECTED_CHAIN_ID && state.chainId !== EXPECTED_CHAIN_ID) {
    state.votingStatus = -1;
    state.candidateCount = 0;
    state.hasVoted = true;
    state.isAdmin = false;
    renderWallet(state);
    renderVoting({ ...state, totalVotes: "-" });
    renderCandidates([]);
    renderWinner(null);
    updateButtons(state);
    showMessage(`Select chain ID ${EXPECTED_CHAIN_ID} in MetaMask.`, "error");
    return false;
  }

  const previousBusy = state.busy;
  state.busy = true;
  updateButtons(state);

  try {
    const [admin, status, totalVotes, count] = await Promise.all([
      readContract.admin(),
      readContract.votingStatus(),
      readContract.totalVotes(),
      readContract.getCandidateCount()
    ]);

    state.votingStatus = Number(status);
    state.candidateCount = Number(count);
    state.isAdmin = Boolean(
      state.account && admin.toLowerCase() === state.account.toLowerCase()
    );
    state.hasVoted = state.account
      ? await readContract.hasVoted(state.account)
      : false;

    renderWallet(state);
    renderVoting({ ...state, totalVotes });
    renderCandidates(await readCandidates());

    const winner =
      state.votingStatus === 2 && state.candidateCount > 0
        ? await readContract.getWinner()
        : null;
    renderWinner(winner);
    return true;
  } catch (error) {
    showMessage(normalizeError(error), "error");
    return false;
  } finally {
    state.busy = previousBusy;
    updateButtons(state);
  }
}

async function connectWallet() {
  clearMessage();
  try {
    await provider.send("eth_requestAccounts", []);
    await prepareContracts();
    if (await refresh()) showMessage("Wallet connected", "success");
  } catch (error) {
    showMessage(normalizeError(error), "error");
  }
}

async function sendTransaction(title, action) {
  if (!writeContract) {
    showMessage("Connect MetaMask first", "error");
    return false;
  }

  state.busy = true;
  updateButtons(state);
  clearMessage();
  showTransaction(`${title}: confirm in MetaMask`);

  let transactionHash = "";

  try {
    const transaction = await action();
    transactionHash = transaction.hash;
    showTransaction(`${title}: waiting for confirmation`, transactionHash);

    const receipt = await transaction.wait();
    showTransaction(`Confirmed in block ${receipt.blockNumber}`, transactionHash);
    await refresh();
    showMessage(`${title} completed`, "success");
    return true;
  } catch (error) {
    const message = normalizeError(error);
    showTransaction(message, transactionHash);
    showMessage(message, "error");
    return false;
  } finally {
    state.busy = false;
    updateButtons(state);
  }
}

async function vote() {
  const id = selectedCandidateId();
  if (id === null) return showMessage("Select a candidate", "error");
  await sendTransaction("Vote", () => writeContract.vote(id));
}

async function addCandidate() {
  const name = candidateName();
  if (!name) return showMessage("Candidate name cannot be empty", "error");

  if (await sendTransaction("Add candidate", () => writeContract.addCandidate(name))) {
    clearCandidateName();
  }
}

async function walletChanged(text) {
  try {
    await prepareContracts();
    if (await refresh()) showMessage(text, "info");
  } catch (error) {
    showMessage(normalizeError(error), "error");
  }
}

async function initialize() {
  setContractAddress(CONTRACT_ADDRESS);

  if (!window.ethereum) {
    state.busy = true;
    updateButtons(state);
    showMessage("MetaMask is not installed", "error");
    return;
  }

  if (!isAddress(CONTRACT_ADDRESS) || isZeroAddress(CONTRACT_ADDRESS)) {
    state.busy = true;
    updateButtons(state);
    showMessage("Run npm run deploy:local first", "error");
    return;
  }

  await prepareContracts();
  window.ethereum.on("accountsChanged", () => walletChanged("Account changed"));
  window.ethereum.on("chainChanged", () => walletChanged("Network changed"));
  await refresh();
}

on("connectButton", "click", connectWallet);
on("refreshButton", "click", async () => {
  clearMessage();
  await prepareContracts();
  if (await refresh()) showMessage("Data refreshed", "info");
});
on("candidatesList", "change", () => updateButtons(state));
on("voteButton", "click", vote);
on("addCandidateButton", "click", addCandidate);
on("startVotingButton", "click", () =>
  sendTransaction("Start voting", () => writeContract.startVoting())
);
on("endVotingButton", "click", () =>
  sendTransaction("End voting", () => writeContract.endVoting())
);

initialize().catch((error) => showMessage(normalizeError(error), "error"));
