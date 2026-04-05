const hre = require("hardhat");

async function main() {
  const [deployer] = await hre.ethers.getSigners();

  console.log("Deploying contracts with the account:", deployer.address);

  const CoinFlip = await hre.ethers.getContractFactory("CoinFlip");
  const coinFlip = await CoinFlip.deploy();

  await coinFlip.waitForDeployment();

  console.log("CoinFlip deployed to:", await coinFlip.getAddress());
  
  // Fund the contract with some initial BNB to allow payouts
  console.log("Funding contract with 0.1 BNB...");
  const tx = await deployer.sendTransaction({
    to: await coinFlip.getAddress(),
    value: hre.ethers.parseEther("0.1"),
  });
  await tx.wait();
  console.log("Contract funded!");
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});

