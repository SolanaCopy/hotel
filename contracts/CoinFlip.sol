// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

contract CoinFlip {
    address public owner;
    uint256 public minBet = 0.01 ether;

    event BetPlaced(address indexed player, uint256 amount, bool won);
    event ContractFunded(address indexed sender, uint256 amount);

    constructor() {
        owner = msg.sender;
    }

    modifier onlyOwner() {
        require(msg.sender == owner, "Not owner");
        _;
    }

    function flip() external payable {
        require(msg.value >= minBet, "Bet too small");
        require(address(this).balance >= msg.value * 2, "Contract has insufficient funds");

        // Simple pseudo-randomness (Not secure for high-stakes production!)
        bool won = (block.timestamp + block.prevrandao + uint256(uint160(msg.sender))) % 2 == 0;

        if (won) {
            payable(msg.sender).transfer(msg.value * 2);
        }

        emit BetPlaced(msg.sender, msg.value, won);
    }

    function fund() external payable {
        emit ContractFunded(msg.sender, msg.value);
    }

    function withdraw() external onlyOwner {
        payable(owner).transfer(address(this).balance);
    }

    receive() external payable {}
}

