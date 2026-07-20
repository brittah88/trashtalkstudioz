# TrashTalk Studioz — Metadata

Placeholder scaffold for the collection's ERC-721 metadata. `sample/` shows
what `generate-metadata.js` produces (3 example tokens); the full run isn't
committed since 10,000 JSON files don't belong in git.

## Replacing placeholder art

1. Put your real per-token images (or generative trait layers) in `images/`.
2. Update `traits.json` with your actual trait categories and values.
3. Pin `images/` to IPFS (e.g. via [nft.storage](https://nft.storage) or
   [Pinata](https://pinata.cloud)) and note the resulting CID.
4. Run the generator, pointing it at that CID:

   ```bash
   node generate-metadata.js 10000 "ipfs://<YOUR_IMAGES_CID>/{id}.png"
   ```

   (Adjust the generator if each token has a distinct image filename rather
   than a shared placeholder — swap the `image` field per token instead of
   reusing one URI.)
5. Pin the generated `output/` directory to IPFS and note that CID.
6. Set `BASE_TOKEN_URI=ipfs://<YOUR_METADATA_CID>/` in `contract/.env`
   before deploying, or call `setBaseURI(...)` on the deployed contract.

Token URIs resolve as `{baseURI}{tokenId}` (no `.json` suffix), matching
OpenZeppelin's default `ERC721.tokenURI` behavior — so file names in the
metadata directory should be `1`, `2`, `3`, ... or your pinning service
should serve `{id}.json` at that path via directory listing (this is how
IPFS directory CIDs work when files are named `1.json`, `2.json`, etc.,
and you point `BASE_TOKEN_URI` at the directory CID).
