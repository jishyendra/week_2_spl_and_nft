import { address, appendTransactionMessageInstructions, assertIsTransactionWithBlockhashLifetime, createKeyPairSignerFromBytes, createSolanaRpc, createSolanaRpcSubscriptions, createTransactionMessage, getSignatureFromTransaction, sendAndConfirmTransactionFactory, setTransactionMessageFeePayer, setTransactionMessageLifetimeUsingBlockhash, signTransactionMessageWithSigners } from "@solana/kit";
import wallet from "../wallet.json";
import { publicKey } from "@metaplex-foundation/umi";
import { findAssociatedTokenPda, getCreateAssociatedTokenInstruction, getMintToInstruction, TOKEN_PROGRAM_ADDRESS, type CreateAssociatedTokenInput } from "@solana-program/token";
import { getCreateAccountInstruction } from "@solana-program/system";
import { findAssetSignerPda } from "@metaplex-foundation/mpl-core";

export const DEVNET = "https://api.devnet.solana.com";

const rpc = createSolanaRpc(DEVNET);
const rpcSubscriptions = createSolanaRpcSubscriptions("wss:api.devnet.solana.com");

const sendAndConfirm = sendAndConfirmTransactionFactory({ rpc, rpcSubscriptions });

(async () => {
  const signer = await createKeyPairSignerFromBytes(new Uint8Array(wallet));
  const mintAddress = address("G1BxTyGb2L1FfcXCYKkWQYBGUn9BEod9yhWVTd1VegLT");

  const latestBlockhash = (await rpc.getLatestBlockhash().send()).value;

  const msg = createTransactionMessage({ version: 0 });
  const msgWithFeePayer = setTransactionMessageFeePayer(signer.address, msg)
  const msgWithLifetime = setTransactionMessageLifetimeUsingBlockhash(latestBlockhash, msgWithFeePayer);

  const [ata] = await findAssociatedTokenPda({
    mint: mintAddress,
    owner: signer.address,
    tokenProgram: TOKEN_PROGRAM_ADDRESS,
  });

  const ataIxInput: CreateAssociatedTokenInput = {
    payer: signer,
    ata,
    owner: signer.address,
    mint: mintAddress,
  }
  const tx = appendTransactionMessageInstructions([
    getCreateAssociatedTokenInstruction({ ...ataIxInput }),
    getMintToInstruction({ mint: mintAddress, amount: 5n * 9n, mintAuthority: signer.address, token: ata, }),
  ], msgWithLifetime);

  const signedTx = await signTransactionMessageWithSigners(tx);

  assertIsTransactionWithBlockhashLifetime(signedTx);

  await sendAndConfirm(signedTx, { commitment: "confirmed" });
  const trxSignature = getSignatureFromTransaction(signedTx);
  console.log(`ATA:${ata} minting tx signature:${trxSignature}`);
})()


