const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("TrashTalkStudioz", function () {
  const BASE_URI = "ipfs://test-cid/";
  const MINT_PRICE = ethers.parseEther("0.01");

  async function deployFixture() {
    const [owner, alice, bob, royaltyReceiver] = await ethers.getSigners();
    const Factory = await ethers.getContractFactory("TrashTalkStudioz");
    const contract = await Factory.deploy(BASE_URI, royaltyReceiver.address, 500);
    await contract.waitForDeployment();
    return { contract, owner, alice, bob, royaltyReceiver };
  }

  it("sets name, symbol, and initial state", async function () {
    const { contract } = await deployFixture();
    expect(await contract.name()).to.equal("TrashTalk Studioz");
    expect(await contract.symbol()).to.equal("TTS");
    expect(await contract.totalSupply()).to.equal(0);
    expect(await contract.mintOpen()).to.equal(false);
    expect(await contract.mintPrice()).to.equal(MINT_PRICE);
  });

  it("reverts mint when mint is closed", async function () {
    const { contract, alice } = await deployFixture();
    await expect(
      contract.connect(alice).mint(1, { value: MINT_PRICE })
    ).to.be.revertedWith("Mint is not open");
  });

  it("allows minting once opened, with correct payment", async function () {
    const { contract, alice } = await deployFixture();
    await contract.setMintOpen(true);

    await expect(
      contract.connect(alice).mint(2, { value: MINT_PRICE * 2n })
    ).to.changeEtherBalances([alice], [-(MINT_PRICE * 2n)]);

    expect(await contract.totalSupply()).to.equal(2);
    expect(await contract.ownerOf(1)).to.equal(alice.address);
    expect(await contract.ownerOf(2)).to.equal(alice.address);
    expect(await contract.mintedPerWallet(alice.address)).to.equal(2);
  });

  it("reverts on incorrect payment", async function () {
    const { contract, alice } = await deployFixture();
    await contract.setMintOpen(true);
    await expect(
      contract.connect(alice).mint(1, { value: MINT_PRICE - 1n })
    ).to.be.revertedWith("Incorrect ETH sent");
  });

  it("enforces the per-wallet mint limit", async function () {
    const { contract, alice } = await deployFixture();
    await contract.setMintOpen(true);
    await contract.connect(alice).mint(10, { value: MINT_PRICE * 10n });
    await expect(
      contract.connect(alice).mint(1, { value: MINT_PRICE })
    ).to.be.revertedWith("Exceeds per-wallet limit");
  });

  it("reverts once max supply would be exceeded", async function () {
    const { contract } = await deployFixture();
    await contract.setMintOpen(true);
    // MAX_SUPPLY is 10_000; simulate by minting via ownerMint close to the cap.
    const ownerAddress = await contract.owner();
    for (let minted = 0; minted < 9999; minted += 500) {
      const chunk = Math.min(500, 9999 - minted);
      await contract.ownerMint(ownerAddress, chunk);
    }
    const [, alice] = await ethers.getSigners();
    await expect(
      contract.connect(alice).mint(2, { value: MINT_PRICE * 2n })
    ).to.be.revertedWith("Exceeds max supply");
  });

  it("only owner can call admin functions", async function () {
    const { contract, alice } = await deployFixture();
    await expect(contract.connect(alice).setMintOpen(true)).to.be.revertedWithCustomError(
      contract,
      "OwnableUnauthorizedAccount"
    );
    await expect(contract.connect(alice).withdraw()).to.be.revertedWithCustomError(
      contract,
      "OwnableUnauthorizedAccount"
    );
  });

  it("lets the owner withdraw collected funds", async function () {
    const { contract, owner, alice } = await deployFixture();
    await contract.setMintOpen(true);
    await contract.connect(alice).mint(1, { value: MINT_PRICE });

    await expect(contract.connect(owner).withdraw()).to.changeEtherBalances(
      [owner],
      [MINT_PRICE]
    );
  });

  it("reports ERC-2981 royalty info at 5%", async function () {
    const { contract, royaltyReceiver } = await deployFixture();
    await contract.setMintOpen(true);
    const [, alice] = await ethers.getSigners();
    await contract.connect(alice).mint(1, { value: MINT_PRICE });

    const salePrice = ethers.parseEther("1");
    const [receiver, royaltyAmount] = await contract.royaltyInfo(1, salePrice);
    expect(receiver).to.equal(royaltyReceiver.address);
    expect(royaltyAmount).to.equal(salePrice * 500n / 10000n);
  });

  it("returns tokenURI built from the base URI", async function () {
    const { contract, alice } = await deployFixture();
    await contract.setMintOpen(true);
    await contract.connect(alice).mint(1, { value: MINT_PRICE });
    expect(await contract.tokenURI(1)).to.equal(`${BASE_URI}1`);
  });
});
