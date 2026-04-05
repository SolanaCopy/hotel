const hre = require("hardhat");

async function main() {
  const [deployer] = await hre.ethers.getSigners();

  console.log("HotelEmpire deployen met account:", deployer.address);

  // We gebruiken de deployer zelf als devAddress voor de fees
  const HotelEmpire = await hre.ethers.getContractFactory("HotelEmpire");
  const hotelEmpire = await HotelEmpire.deploy(deployer.address);

  await hotelEmpire.waitForDeployment();

  const address = await hotelEmpire.getAddress();
  console.log("HotelEmpire gedeployed naar:", address);
  
  // Optioneel: Initiële liquiditeit toevoegen zodat eerste gebruikers kunnen claimen
  console.log("Contract financieren met 0.1 BNB voor initiële ROI uitbetalingen...");
  const tx = await deployer.sendTransaction({
    to: address,
    value: hre.ethers.parseEther("0.1"),
  });
  await tx.wait();
  console.log("HotelEmpire is klaar voor gebruik!");
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});

