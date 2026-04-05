const hre = require("hardhat");

async function main() {
  const [deployer] = await hre.ethers.getSigners();

  console.log("Deploying GoldMiner with the account:", deployer.address);

  // We gebruiken de deployer zelf als devAddress voor de fees
  const GoldMiner = await hre.ethers.getContractFactory("GoldMiner");
  const goldMiner = await GoldMiner.deploy(deployer.address);

  await goldMiner.waitForDeployment();

  const address = await goldMiner.getAddress();
  console.log("GoldMiner gedeployed naar:", address);
  
  // Initiële liquiditeit toevoegen om de markt te starten
  console.log("Markt starten met 0.1 BNB...");
  const tx = await deployer.sendTransaction({
    to: address,
    value: hre.ethers.parseEther("0.1"),
  });
  await tx.wait();
  console.log("Markt is live!");
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});

