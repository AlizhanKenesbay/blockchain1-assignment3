import { networkLabel, shortenAddress, statusLabel } from "./utils.js";

const get = (id) => document.getElementById(id);

export function showMessage(text, type = "info") {
  const box = get("message");
  box.textContent = text;
  box.className = `message ${type}`;
  box.hidden = false;
}

export function clearMessage() {
  get("message").hidden = true;
}

export function selectedCandidateId() {
  const radio = document.querySelector('input[name="candidate"]:checked');
  return radio ? Number(radio.value) : null;
}

export function renderWallet({ account, chainId, isAdmin }) {
  get("accountValue").textContent = account ? shortenAddress(account) : "Not connected";
  get("accountValue").title = account;
  get("networkValue").textContent = chainId ? networkLabel(chainId) : "-";
  get("roleValue").textContent = account
    ? isAdmin
      ? "Administrator"
      : "Voter"
    : "-";
}

export function renderVoting({ account, votingStatus, totalVotes, hasVoted }) {
  get("votingStatus").textContent = statusLabel(votingStatus);
  get("totalVotes").textContent = totalVotes.toString();
  get("voterStatus").textContent = !account
    ? "Connect wallet to vote"
    : hasVoted
      ? "Vote already submitted"
      : votingStatus === 1
        ? "You can vote"
        : "Voting is not active";
}

export function renderCandidates(candidates) {
  const list = get("candidatesList");
  list.replaceChildren();
  get("emptyCandidates").hidden = candidates.length > 0;

  for (const [id, name, votes] of candidates) {
    const row = document.createElement("label");
    row.className = "candidate";

    const radio = document.createElement("input");
    radio.type = "radio";
    radio.name = "candidate";
    radio.value = id.toString();

    const nameText = document.createElement("span");
    nameText.textContent = `${name} (ID: ${id})`;

    const voteText = document.createElement("span");
    voteText.textContent = `${votes} vote(s)`;

    row.append(radio, nameText, voteText);
    list.appendChild(row);
  }
}

export function renderWinner(winner) {
  get("winnerSection").hidden = !winner;
  if (!winner) return;

  const [, name, votes, tie] = winner;
  get("winnerText").textContent = tie
    ? `${name} has ${votes} vote(s). The result is a tie.`
    : `${name} won with ${votes} vote(s).`;
}

export function showTransaction(text, hash = "") {
  get("transactionSection").hidden = false;
  get("transactionStatus").textContent = text;
  get("transactionHashRow").hidden = !hash;
  get("transactionHash").textContent = hash;
}

export function updateButtons(state) {
  const selected = selectedCandidateId() !== null;
  const canVote =
    state.account &&
    state.votingStatus === 1 &&
    !state.hasVoted &&
    selected &&
    !state.busy;

  get("connectButton").disabled = state.busy;
  get("refreshButton").disabled = state.busy;
  get("voteButton").disabled = !canVote;
  get("adminSection").hidden = !state.isAdmin;

  get("candidateName").disabled = state.busy || state.votingStatus !== 0;
  get("addCandidateButton").disabled = state.busy || state.votingStatus !== 0;
  get("startVotingButton").disabled =
    state.busy || state.votingStatus !== 0 || state.candidateCount < 2;
  get("endVotingButton").disabled = state.busy || state.votingStatus !== 1;

  document.querySelectorAll('input[name="candidate"]').forEach((radio) => {
    radio.disabled =
      state.busy || state.votingStatus !== 1 || state.hasVoted || !state.account;
  });
}

export function candidateName() {
  return get("candidateName").value.trim();
}

export function clearCandidateName() {
  get("candidateName").value = "";
}

export function setContractAddress(address) {
  get("contractAddress").textContent = address;
}

export function on(id, event, handler) {
  get(id).addEventListener(event, handler);
}
