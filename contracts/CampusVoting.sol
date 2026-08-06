// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

contract CampusVoting {
    struct Candidate {
        uint256 id;
        string name;
        uint256 voteCount;
    }

    enum VotingStatus {
        NotStarted,
        Active,
        Ended
    }

    address public immutable admin;
    VotingStatus public votingStatus;
    uint256 public totalVotes;

    Candidate[] private candidates;
    mapping(address => bool) public hasVoted;

    event CandidateAdded(uint256 indexed candidateId, string name);
    event VotingStarted();
    event VoteSubmitted(address indexed voter, uint256 indexed candidateId);
    event VotingEnded(uint256 totalVotes);

    modifier onlyAdmin() {
        require(msg.sender == admin, "Only admin");
        _;
    }

    modifier votingIsActive() {
        require(votingStatus == VotingStatus.Active, "Voting is not active");
        _;
    }

    constructor() {
        admin = msg.sender;
    }

    function addCandidate(string memory name) external onlyAdmin {
        require(votingStatus == VotingStatus.NotStarted, "Voting already started");
        require(bytes(name).length > 0, "Empty candidate name");

        uint256 candidateId = candidates.length;
        candidates.push(Candidate(candidateId, name, 0));
        emit CandidateAdded(candidateId, name);
    }

    function startVoting() external onlyAdmin {
        require(votingStatus == VotingStatus.NotStarted, "Voting already started");
        require(candidates.length >= 2, "At least two candidates required");

        votingStatus = VotingStatus.Active;
        emit VotingStarted();
    }

    function vote(uint256 candidateId) external votingIsActive {
        require(!hasVoted[msg.sender], "Address already voted");
        require(candidateId < candidates.length, "Candidate does not exist");

        hasVoted[msg.sender] = true;
        candidates[candidateId].voteCount += 1;
        totalVotes += 1;

        emit VoteSubmitted(msg.sender, candidateId);
    }

    function endVoting() external onlyAdmin votingIsActive {
        votingStatus = VotingStatus.Ended;
        emit VotingEnded(totalVotes);
    }

    function getCandidate(uint256 candidateId)
        external
        view
        returns (uint256 id, string memory name, uint256 voteCount)
    {
        require(candidateId < candidates.length, "Candidate does not exist");
        Candidate storage candidate = candidates[candidateId];
        return (candidate.id, candidate.name, candidate.voteCount);
    }

    function getCandidateCount() external view returns (uint256) {
        return candidates.length;
    }

    function getWinner()
        external
        view
        returns (uint256 id, string memory name, uint256 voteCount, bool isTie)
    {
        require(votingStatus == VotingStatus.Ended, "Voting has not ended");
        require(candidates.length > 0, "No candidates");

        uint256 winnerIndex = 0;
        bool tie = false;

        for (uint256 i = 1; i < candidates.length; i++) {
            if (candidates[i].voteCount > candidates[winnerIndex].voteCount) {
                winnerIndex = i;
                tie = false;
            } else if (candidates[i].voteCount == candidates[winnerIndex].voteCount) {
                tie = true;
            }
        }

        Candidate storage winner = candidates[winnerIndex];
        return (winner.id, winner.name, winner.voteCount, tie);
    }
}
