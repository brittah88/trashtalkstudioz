const hre = require("hardhat");

async function main() {
  const baseTokenURI = process.env.BASE_TOKEN_URI || "ipfs://REPLACE_WITH_YOUR_CID/";
  const [deployer] = await hre.ethers.getSigners();
  const royaltyReceiver = process.env.ROYALTY_RECEIVER || deployer.address;
  const royaltyFeeBps = process.env.ROYALTY_FEE_BPS || "500";

  console.log("Deploying TrashTalkStudioz with account:", deployer.address);
  console.log("Base token URI:", baseTokenURI);
  console.log("Royalty receiver:", royaltyReceiver, "fee bps:", royaltyFeeBps);

  const TrashTalkStudioz = await hre.ethers.getContractFactory("TrashTalkStudioz");
  const contract = await TrashTalkStudioz.deploy(baseTokenURI, royaltyReceiver, royaltyFeeBps);
  await contract.waitForDeployment();

  const address = await contract.getAddress();
  console.log("TrashTalkStudioz deployed to:", address);
  console.log("Network:", hre.network.name);
  console.log("\nNext steps:");
  console.log("1. Verify: npx hardhat verify --network", hre.network.name, address, `"${baseTokenURI}"`, royaltyReceiver, royaltyFeeBps);
  console.log("2. Call setMintOpen(true) when ready to open minting.");
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
