import { createUmi } from "@metaplex-foundation/umi-bundle-defaults";
import wallet from "../wallet.json";
import { createMetadataAccountV3, fetchDigitalAsset, mplTokenMetadata, updateV1, type CreateMetadataAccountV3InstructionAccounts, type CreateMetadataAccountV3InstructionArgs, type DataV2Args, type UpdateV1InstructionAccounts, type UpdateV1InstructionArgs } from "@metaplex-foundation/mpl-token-metadata";
export const DEVNET = "https://api.devnet.solana.com";
import { keypairIdentity, publicKey } from "@metaplex-foundation/umi";
import bs58 from "bs58";

const umi = createUmi(DEVNET).use(mplTokenMetadata());
// const imageUrl = "https://nft-uploader-nine.vercel.app/api/images/6a00c86f630a09a74d51c2ac";
const metadataUrl = "https://nft-uploader-nine.vercel.app/api/metadata/6a00c887630a09a74d51c2ae";

(async () => {
  const signer = umi.eddsa.createKeypairFromSecretKey(new Uint8Array(wallet))
  umi.use(keypairIdentity(signer));
  const mintAddress = publicKey("G1BxTyGb2L1FfcXCYKkWQYBGUn9BEod9yhWVTd1VegLT");


  // const accounts: CreateMetadataAccountV3InstructionAccounts = {
  //   mint: mintAddress,
  //   mintAuthority: umi.payer,
  // };
  // const data: DataV2Args = {
  //   name: 'OCTOPOPS@TURBIN3',
  //   symbol: 'OCTURB3',
  //   uri: metadataUrl,
  //   sellerFeeBasisPoints: 1,
  //   uses: null,
  //   creators: null,
  //   collection: null,
  // };
  // const args: CreateMetadataAccountV3InstructionArgs = {
  //   data,
  //   collectionDetails: null,
  //   isMutable: true,
  // };
  //
  // const tx = await createMetadataAccountV3(umi, { ...accounts, ...args }).sendAndConfirm(umi);
  //

  const asset = await fetchDigitalAsset(umi, mintAddress);
  const tx = await updateV1(umi, {
    mint: mintAddress,
    authority: umi.payer,
    data: {
      ...asset.metadata,
      name: 'OCTOPOPS@TURBIN3',
      symbol: 'OCTURB3',
      uri: metadataUrl,
    }
  }).sendAndConfirm(umi);
  console.log(bs58.encode(tx.signature));
})()




