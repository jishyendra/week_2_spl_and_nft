import { createKeyPairSignerFromBytes, createKeyPairFromBytes, createSolanaRpc, createSolanaRpcSubscriptions, generateKeyPairSigner, sendAndConfirmTransactionFactory, createTransactionMessage, setTransactionMessageFeePayer, setTransactionMessageLifetimeUsingBlockhash, appendTransactionMessageInstructions, signTransactionMessageWithSigners, assertIsTransactionWithBlockhashLifetime, getSignatureFromTransaction } from "@solana/kit";
import wallet from "../wallet.json";
// import mintWallet from "../mint.json";

import { getInitializeMintInstruction, getMintSize, TOKEN_PROGRAM_ADDRESS } from "@solana-program/token";
import { getCreateAccountInstruction } from "@solana-program/system";

export const DEVNET = "https://api.devnet.solana.com";
const DECIMALS = 9;
const rpc = createSolanaRpc(DEVNET);
const rpcSubscriptions = createSolanaRpcSubscriptions("wss:api.devnet.solana.com");

const sendAndConfirm = sendAndConfirmTransactionFactory({ rpc, rpcSubscriptions });

(async () => {
  const signer = await createKeyPairSignerFromBytes(new Uint8Array(wallet));
  const balance = await rpc.getBalance(signer.address).send();
  console.log("Signer Wallet:", signer.address, "Sol Balance:", balance.value);

  // const mint = await createKeyPairSignerFromBytes(new Uint8Array(mintWallet));
  const mint = await generateKeyPairSigner();
  const size = getMintSize();
  const rent = await rpc.getMinimumBalanceForRentExemption(BigInt(size)).send();
  const latestBlockhash = (await rpc.getLatestBlockhash().send()).value;

  const msg = createTransactionMessage({ version: 0 });
  const msgWithFeePayer = setTransactionMessageFeePayer(signer.address, msg)
  const msgWithLifetime = setTransactionMessageLifetimeUsingBlockhash(latestBlockhash, msgWithFeePayer);
  const mintTx = appendTransactionMessageInstructions([
    getCreateAccountInstruction({
      payer: signer,
      newAccount: mint,
      lamports: rent,
      space: size,
      programAddress: TOKEN_PROGRAM_ADDRESS,
    }),
    getInitializeMintInstruction({
      mint: mint.address,
      decimals: DECIMALS,
      mintAuthority: signer.address,
      freezeAuthority: signer.address,
    }),

  ], msgWithLifetime);

  const signedTx = await signTransactionMessageWithSigners(mintTx);
  assertIsTransactionWithBlockhashLifetime(signedTx);

  await sendAndConfirm(signedTx, { commitment: "confirmed" });
  const signature = getSignatureFromTransaction(signedTx);
  console.log("Create Mint trx signature:", signature);

})()



