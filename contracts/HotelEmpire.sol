// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

/**
 * @title HotelEmpire
 * @dev Een hotel-tycoon spel waar je gebouwen koopt voor een dagelijkse ROI.
 * Verschillende gebouwen hebben verschillende kosten en ROI percentages.
 */
contract HotelEmpire {
    struct BuildingType {
        string name;
        uint256 cost;
        uint256 dailyRoiPerc; // in PERC_DIVIDER (bijv. 50 = 5% per dag)
    }

    struct UserBuilding {
        uint256 buildingTypeId;
        uint256 purchaseTimestamp;
    }

    struct User {
        UserBuilding[] buildings;
        uint256 lastClaimTimestamp;
        uint256 pendingRewards;
    }

    uint256 public constant PERC_DIVIDER = 1000;
    uint256 public constant SECONDS_IN_DAY = 86400;
    uint256 public constant DEV_FEE = 30; // 3%
    
    BuildingType[] public buildingTypes;
    mapping(address => User) public users;
    
    address public owner;
    address public devAddress;

    event BuildingBought(address indexed user, uint256 buildingTypeId, uint256 cost);
    event RewardsClaimed(address indexed user, uint256 amount);

    constructor(address _dev) {
        owner = msg.sender;
        devAddress = _dev;
        
        // Initiële gebouwtypes
        buildingTypes.push(BuildingType("Budget Hostel", 0.01 ether, 50));   // 5% daily
        buildingTypes.push(BuildingType("Standard Hotel", 0.05 ether, 70));  // 7% daily
        buildingTypes.push(BuildingType("Luxury Resort", 0.1 ether, 100));   // 10% daily
    }

    modifier onlyOwner() {
        require(msg.sender == owner, "Alleen de eigenaar kan dit doen");
        _;
    }

    function buyBuilding(uint256 _buildingTypeId) external payable {
        require(_buildingTypeId < buildingTypes.length, "Ongeldig gebouw type");
        require(msg.value == buildingTypes[_buildingTypeId].cost, "Onjuist bedrag betaald");

        // Eerst beloningen bijwerken voor de nieuwe aankoop
        _updateRewards(msg.sender);

        users[msg.sender].buildings.push(UserBuilding({
            buildingTypeId: _buildingTypeId,
            purchaseTimestamp: block.timestamp
        }));

        // Fee naar dev
        uint256 fee = (msg.value * DEV_FEE) / PERC_DIVIDER;
        payable(devAddress).transfer(fee);

        emit BuildingBought(msg.sender, _buildingTypeId, msg.value);
    }

    function claimRewards() external {
        _updateRewards(msg.sender);
        uint256 amount = users[msg.sender].pendingRewards;
        require(amount > 0, "Geen beloningen om te claimen");
        require(address(this).balance >= amount, "Onvoldoende saldo in contract");

        users[msg.sender].pendingRewards = 0;
        payable(msg.sender).transfer(amount);

        emit RewardsClaimed(msg.sender, amount);
    }

    function _updateRewards(address _user) internal {
        users[_user].pendingRewards += calculateNewRewards(_user);
        users[_user].lastClaimTimestamp = block.timestamp;
    }

    function calculateNewRewards(address _user) public view returns (uint256) {
        User storage user = users[_user];
        if (user.buildings.length == 0) return 0;

        uint256 totalRewards = 0;
        uint256 lastTime = user.lastClaimTimestamp;
        
        for (uint256 i = 0; i < user.buildings.length; i++) {
            UserBuilding storage ub = user.buildings[i];
            // Beloningen starten vanaf aankoop of laatste claim, wat het laatst was
            uint256 startTime = ub.purchaseTimestamp > lastTime ? ub.purchaseTimestamp : lastTime;
            
            if (block.timestamp > startTime) {
                uint256 timePassed = block.timestamp - startTime;
                BuildingType storage bt = buildingTypes[ub.buildingTypeId];
                
                // Beloning = (kosten * ROI% / 1000) * (verstreken tijd / seconden per dag)
                uint256 rewardPerDay = (bt.cost * bt.dailyRoiPerc) / PERC_DIVIDER;
                totalRewards += (rewardPerDay * timePassed) / SECONDS_IN_DAY;
            }
        }
        return totalRewards;
    }

    function getBuildingTypes() external view returns (BuildingType[] memory) {
        return buildingTypes;
    }

    function getUserBuildings(address _user) external view returns (UserBuilding[] memory) {
        return users[_user].buildings;
    }

    function getUserData(address _user) external view returns (uint256 pending, uint256 buildingCount, uint256 lastClaim) {
        User storage user = users[_user];
        return (user.pendingRewards + calculateNewRewards(_user), user.buildings.length, user.lastClaimTimestamp);
    }

    // Admin functies
    function addBuildingType(string memory _name, uint256 _cost, uint256 _roi) external onlyOwner {
        buildingTypes.push(BuildingType(_name, _cost, _roi));
    }

    function setDevAddress(address _newDev) external onlyOwner {
        devAddress = _newDev;
    }

    receive() external payable {}
}

