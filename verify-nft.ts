import {
    createNft,
    fetchDigitalAsset, findMetadataPda,
    mplTokenMetadata, verifyCollection, verifyCollectionV1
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
    percentAmount,
    publicKey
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

    const collectionAddress = publicKey(
        "J1jjLk5uTH5VPZkkVSsnspy19rEkPLAaFeHqXmNYLAVW"
    );

    const nftAddress = publicKey(
        "8Wqme5VJea95FSbw97JDoMv1Xud1yFEuXX2yfWE4gSbx"
    );

    console.log(`verifying NFT...`)

    const transaction = verifyCollectionV1(umi, {
        metadata: findMetadataPda(umi, {mint: nftAddress}),
        collectionMint: collectionAddress,
        authority: umi.identity
    });

    await transaction.sendAndConfirm(umi);

    console.log(`NFT ${
        nftAddress
    } verified as member of collection ${
        collectionAddress
    }! See Explorer at ${
        getExplorerLink("address", nftAddress, "devnet")
    }`)
}

main().catch(console.error);
