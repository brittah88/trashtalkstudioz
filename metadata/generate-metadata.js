// Generates placeholder ERC-721 metadata JSON for the full collection.
// Run: node generate-metadata.js [supply] [imageBaseURI]
//
// Replace metadata/images/placeholder.svg with your real per-token art
// (or a generative pipeline), swap the values in traits.json for your
// actual trait layers, then re-run this script before pinning `output/`
// and `images/` to IPFS.

const fs = require("fs");
const path = require("path");

const SUPPLY = parseInt(process.argv[2] || "10000", 10);
const IMAGE_BASE_URI =
  process.argv[3] || "ipfs://REPLACE_WITH_YOUR_IMAGES_CID/placeholder.svg";

const traits = JSON.parse(
  fs.readFileSync(path.join(__dirname, "traits.json"), "utf8")
);
const traitNames = Object.keys(traits);

function pick(list, seed) {
  return list[seed % list.length];
}

const outDir = path.join(__dirname, "output");
fs.mkdirSync(outDir, { recursive: true });

for (let tokenId = 1; tokenId <= SUPPLY; tokenId++) {
  const attributes = traitNames.map((traitType, idx) => ({
    trait_type: traitType,
    value: pick(traits[traitType], tokenId + idx),
  }));

  const metadata = {
    name: `TrashTalk Studioz #${tokenId}`,
    description: "TrashTalk Studioz — an NFT collection on Base.",
    image: IMAGE_BASE_URI,
    attributes,
  };

  fs.writeFileSync(
    path.join(outDir, `${tokenId}.json`),
    JSON.stringify(metadata, null, 2)
  );
}

console.log(`Generated ${SUPPLY} metadata files in ${outDir}`);
