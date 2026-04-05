// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

/**
 * @title GoldMiner
 * @dev Een leuk mijnbouwspel waar je mijnwerkers inhuurt om goud te verzamelen.
 * Je kunt je goud herinvesteren voor meer mijnwerkers of verkopen voor BNB.
 */
contract GoldMiner {
    uint256 public constant GOLD_TO_HIRE_1MINER = 1080000; // Voor economische balans
    uint256 public constant PERC_DIVIDER = 1000;
    uint256 public constant DEV_FEE = 30; // 3%

    uint256 public marketGold;
    address public owner;
    address public devAddress;

    struct Player {
        uint256 miners;
        uint256 claimedGold;
        uint256 lastHatch;
        address referrer;
    }

    mapping(address => Player) public players;

    event Joined(address indexed player, address indexed referrer, uint256 amount);
    event Compounded(address indexed player, uint256 newMiners);
    event Sold(address indexed player, uint256 bnbAmount);

    constructor(address _dev) {
        owner = msg.sender;
        devAddress = _dev;
        marketGold = 108000000000; // Initiële marktwaarde
    }

    function hireMiners(address ref) external payable {
        uint256 bnbAmount = msg.value;
        uint256 fee = (bnbAmount * DEV_FEE) / PERC_DIVIDER;
        payable(devAddress).transfer(fee);

        uint256 goldBought = calculateGoldBuy(bnbAmount - fee, address(this).balance - bnbAmount);
        
        Player storage p = players[msg.sender];
        
        if (p.referrer == address(0) && ref != msg.sender) {
            p.referrer = ref;
        }

        // 10% bonus voor de referrer
        if (p.referrer != address(0)) {
            players[p.referrer].claimedGold += goldBought / 10;
        }

        p.claimedGold += goldBought;
        compound();
        
        emit Joined(msg.sender, p.referrer, bnbAmount);
    }

    function compound() public {
        Player storage p = players[msg.sender];
        uint256 goldUsed = getGoldSinceLastHatch(msg.sender) + p.claimedGold;
        uint256 newMiners = goldUsed / GOLD_TO_HIRE_1MINER;
        
        p.miners += newMiners;
        p.claimedGold = 0;
        p.lastHatch = block.timestamp;

        marketGold += goldUsed / 5; // Verhoogt schaarste
        
        emit Compounded(msg.sender, newMiners);
    }

    function sellGold() external {
        Player storage p = players[msg.sender];
        uint256 goldOwned = getGoldSinceLastHatch(msg.sender) + p.claimedGold;
        uint256 bnbAmount = calculateGoldSell(goldOwned);
        
        uint256 fee = (bnbAmount * DEV_FEE) / PERC_DIVIDER;
        
        p.claimedGold = 0;
        p.lastHatch = block.timestamp;
        marketGold += goldOwned;

        payable(devAddress).transfer(fee);
        payable(msg.sender).transfer(bnbAmount - fee);
        
        emit Sold(msg.sender, bnbAmount - fee);
    }

    function getGoldSinceLastHatch(address adr) public view returns (uint256) {
        Player storage p = players[adr];
        uint256 secondsPassed = min(GOLD_TO_HIRE_1MINER, block.timestamp - p.lastHatch);
        return secondsPassed * p.miners;
    }

    function calculateGoldBuy(uint256 bnb, uint256 contractBalance) public view returns (uint256) {
        return calculateTrade(bnb, contractBalance, marketGold);
    }

    function calculateGoldSell(uint256 gold) public view returns (uint256) {
        return calculateTrade(gold, marketGold, address(this).balance);
    }

    // Gebruikt een vereenvoudigde versie van de Bancor-formule voor prijsbepaling
    function calculateTrade(uint256 rt, uint256 rs, uint256 bs) public pure returns (uint256) {
        return (bs * rt) / (rs + rt);
    }

    function min(uint256 a, uint256 b) private pure returns (uint256) {
        return a < b ? a : b;
    }
    
    receive() external payable {}
}

