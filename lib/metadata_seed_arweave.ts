
import Arweave from 'arweave';
const arweave = Arweave.init({});
const key = JSON.parse(process.env.ARWEAVE_KEY);
const metadata = {
  name: "My Persistent NFT",
  description: "An NFT with metadata stored permanently on Arweave.",
  image: "ar://<IMAGE_TXID>"
};
const transaction = await arweave.createTransaction({
  data: JSON.stringify(metadata)
}, key);
await arweave.transactions.sign(transaction, key);
await arweave.transactions.post(transaction);
const metadataTxId = transaction.id;
console.log(`Metadata stored at: https://arweave.net/${metadataTxId}`);
