import {
    createNft,
    fetchDigitalAsset,
    mplTokenMetadata
} from "@metaplex-foundation/mpl-token-metadata";

import {
    airdropIfRequired,
    getExplorerLink,
    getKeypairFromFile
} from "@solana-developers/helpers";

import {
    createUmi
} from "@metaplex-foundation/umi-bundle-defaults";

import {
    keypairIdentity,
    generateSigner,
    percentAmount
} from "@metaplex-foundation/umi";

import {
    Connection,
    LAMPORTS_PER_SOL,
    clusterApiUrl
} from "@solana/web3.js";

async function main() {
    const connection = new Connection(clusterApiUrl("devnet"));
    const user = await getKeypairFromFile();
    await airdropIfRequired(
        connection,
        user.publicKey, 1 * LAMPORTS_PER_SOL,
        1 * LAMPORTS_PER_SOL
    );

    console.log("Loaded user", user.publicKey.toBase58());

    const umi = createUmi(connection.rpcEndpoint, {
        commitment: "finalized",
    });

    umi.use(mplTokenMetadata());

    const umiUser = umi.eddsa.createKeypairFromSecretKey(user.secretKey);

    umi.use(keypairIdentity(umiUser));

    console.log("Set of Umi instance for user")

    const collectionMint = generateSigner(umi);

    const transaction = createNft(umi, {
        mint: collectionMint,
        name: "My Collection",
        symbol: "MC",
        uri: "https://raw.githubusercontent.com/rusmemes/solana-expl-token/refs/heads/main/metadata.json",
        sellerFeeBasisPoints: percentAmount(0),
        isCollection: true
    });

    await transaction.sendAndConfirm(umi);

    const createdCollectionNft = await fetchDigitalAsset(
        umi, collectionMint.publicKey
    );

    console.log(`Created Collection! Address is ${getExplorerLink(
        "address",
        createdCollectionNft.mint.publicKey,
        "devnet"
    )}`);
}

main().catch(console.error);
