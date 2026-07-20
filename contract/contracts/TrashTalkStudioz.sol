// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "@openzeppelin/contracts/token/ERC721/ERC721.sol";
import "@openzeppelin/contracts/token/common/ERC2981.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";

/// @title TrashTalk Studioz
/// @notice ERC-721 collection deployed on Base.
contract TrashTalkStudioz is ERC721, ERC2981, Ownable, ReentrancyGuard {
    uint256 public constant MAX_SUPPLY = 10_000;
    uint256 public constant MAX_PER_WALLET = 10;
    uint256 public mintPrice = 0.01 ether;

    uint256 public totalSupply;
    bool public mintOpen;
    string private _baseTokenURI;

    mapping(address => uint256) public mintedPerWallet;

    event MintOpenUpdated(bool open);
    event MintPriceUpdated(uint256 price);
    event BaseURIUpdated(string baseURI);

    constructor(
        string memory baseTokenURI,
        address royaltyReceiver,
        uint96 royaltyFeeBps
    ) ERC721("TrashTalk Studioz", "TTS") Ownable(msg.sender) {
        _baseTokenURI = baseTokenURI;
        _setDefaultRoyalty(royaltyReceiver, royaltyFeeBps);
    }

    /// @notice Mint `quantity` tokens to the caller. Requires mint to be open
    /// and enough ETH to cover `mintPrice * quantity`.
    function mint(uint256 quantity) external payable nonReentrant {
        require(mintOpen, "Mint is not open");
        require(quantity > 0, "Quantity must be > 0");
        require(totalSupply + quantity <= MAX_SUPPLY, "Exceeds max supply");
        require(
            mintedPerWallet[msg.sender] + quantity <= MAX_PER_WALLET,
            "Exceeds per-wallet limit"
        );
        require(msg.value == mintPrice * quantity, "Incorrect ETH sent");

        mintedPerWallet[msg.sender] += quantity;

        for (uint256 i = 0; i < quantity; i++) {
            totalSupply += 1;
            _safeMint(msg.sender, totalSupply);
        }
    }

    /// @notice Owner-only mint for team allocation / giveaways, bypasses payment.
    function ownerMint(address to, uint256 quantity) external onlyOwner {
        require(totalSupply + quantity <= MAX_SUPPLY, "Exceeds max supply");
        for (uint256 i = 0; i < quantity; i++) {
            totalSupply += 1;
            _safeMint(to, totalSupply);
        }
    }

    function setMintOpen(bool open) external onlyOwner {
        mintOpen = open;
        emit MintOpenUpdated(open);
    }

    function setMintPrice(uint256 newPrice) external onlyOwner {
        mintPrice = newPrice;
        emit MintPriceUpdated(newPrice);
    }

    function setBaseURI(string calldata baseTokenURI) external onlyOwner {
        _baseTokenURI = baseTokenURI;
        emit BaseURIUpdated(baseTokenURI);
    }

    function setDefaultRoyalty(address receiver, uint96 feeBps) external onlyOwner {
        _setDefaultRoyalty(receiver, feeBps);
    }

    function withdraw() external onlyOwner nonReentrant {
        uint256 balance = address(this).balance;
        require(balance > 0, "Nothing to withdraw");
        (bool success, ) = payable(owner()).call{value: balance}("");
        require(success, "Withdraw failed");
    }

    function _baseURI() internal view override returns (string memory) {
        return _baseTokenURI;
    }

    function supportsInterface(bytes4 interfaceId)
        public
        view
        override(ERC721, ERC2981)
        returns (bool)
    {
        return super.supportsInterface(interfaceId);
    }
}
