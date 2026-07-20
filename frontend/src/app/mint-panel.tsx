"use client";

import { useState } from "react";
import {
  useAccount,
  useConnect,
  useDisconnect,
  useReadContract,
  useSwitchChain,
  useWaitForTransactionReceipt,
  useWriteContract,
} from "wagmi";
import { CONTRACT_ADDRESS, TARGET_CHAIN, trashTalkStudiozAbi } from "@/lib/contract";

function shortenAddress(address: string) {
  return `${address.slice(0, 6)}...${address.slice(-4)}`;
}

export function MintPanel() {
  const [quantity, setQuantity] = useState(1);
  const { address, isConnected, chainId } = useAccount();
  const { connect, connectors, isPending: isConnecting } = useConnect();
  const { disconnect } = useDisconnect();
  const { switchChain } = useSwitchChain();

  const contractConfigured = Boolean(CONTRACT_ADDRESS);

  const { data: mintPrice } = useReadContract({
    address: CONTRACT_ADDRESS,
    abi: trashTalkStudiozAbi,
    functionName: "mintPrice",
    query: { enabled: contractConfigured },
  });

  const { data: mintOpen } = useReadContract({
    address: CONTRACT_ADDRESS,
    abi: trashTalkStudiozAbi,
    functionName: "mintOpen",
    query: { enabled: contractConfigured },
  });

  const { data: totalSupply } = useReadContract({
    address: CONTRACT_ADDRESS,
    abi: trashTalkStudiozAbi,
    functionName: "totalSupply",
    query: { enabled: contractConfigured },
  });

  const { data: maxSupply } = useReadContract({
    address: CONTRACT_ADDRESS,
    abi: trashTalkStudiozAbi,
    functionName: "MAX_SUPPLY",
    query: { enabled: contractConfigured },
  });

  const {
    writeContract,
    data: txHash,
    isPending: isMinting,
    error: mintError,
  } = useWriteContract();

  const { isLoading: isConfirming, isSuccess: isConfirmed } =
    useWaitForTransactionReceipt({ hash: txHash });

  const onWrongChain = isConnected && chainId !== TARGET_CHAIN.id;

  function handleMint() {
    if (!CONTRACT_ADDRESS || mintPrice === undefined) return;
    writeContract({
      address: CONTRACT_ADDRESS,
      abi: trashTalkStudiozAbi,
      functionName: "mint",
      args: [BigInt(quantity)],
      value: mintPrice * BigInt(quantity),
      chainId: TARGET_CHAIN.id,
    });
  }

  if (!contractConfigured) {
    return (
      <div className="rounded-xl border border-yellow-600/40 bg-yellow-950/30 p-6 text-sm text-yellow-200">
        Set <code>NEXT_PUBLIC_CONTRACT_ADDRESS</code> in{" "}
        <code>frontend/.env.local</code> to the deployed contract address to
        enable minting.
      </div>
    );
  }

  return (
    <div className="w-full max-w-md rounded-xl border border-white/10 bg-white/5 p-6 flex flex-col gap-4">
      <div className="flex items-center justify-between text-sm text-white/60">
        <span>
          {totalSupply !== undefined && maxSupply !== undefined
            ? `${totalSupply.toString()} / ${maxSupply.toString()} minted`
            : "Loading supply..."}
        </span>
        <span>{TARGET_CHAIN.name}</span>
      </div>

      {!isConnected ? (
        <button
          onClick={() => connect({ connector: connectors[0] })}
          disabled={isConnecting}
          className="rounded-lg bg-white text-black font-medium py-3 disabled:opacity-50"
        >
          {isConnecting ? "Connecting..." : "Connect Wallet"}
        </button>
      ) : (
        <>
          <div className="flex items-center justify-between text-sm">
            <span className="text-white/70">
              Connected: {address && shortenAddress(address)}
            </span>
            <button onClick={() => disconnect()} className="text-white/50 underline">
              Disconnect
            </button>
          </div>

          {onWrongChain ? (
            <button
              onClick={() => switchChain({ chainId: TARGET_CHAIN.id })}
              className="rounded-lg bg-orange-500 text-black font-medium py-3"
            >
              Switch to {TARGET_CHAIN.name}
            </button>
          ) : (
            <>
              <div className="flex items-center gap-3">
                <button
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="w-10 h-10 rounded-lg border border-white/20"
                >
                  -
                </button>
                <span className="flex-1 text-center">{quantity}</span>
                <button
                  onClick={() => setQuantity((q) => Math.min(10, q + 1))}
                  className="w-10 h-10 rounded-lg border border-white/20"
                >
                  +
                </button>
              </div>

              <button
                onClick={handleMint}
                disabled={!mintOpen || isMinting || isConfirming}
                className="rounded-lg bg-emerald-500 text-black font-medium py-3 disabled:opacity-50"
              >
                {!mintOpen
                  ? "Mint not open yet"
                  : isMinting || isConfirming
                    ? "Minting..."
                    : mintPrice !== undefined
                      ? `Mint ${quantity} for ${
                          Number(mintPrice * BigInt(quantity)) / 1e18
                        } ETH`
                      : "Mint"}
              </button>

              {isConfirmed && (
                <p className="text-sm text-emerald-400">
                  Mint confirmed! Tx: {txHash && shortenAddress(txHash)}
                </p>
              )}
              {mintError && (
                <p className="text-sm text-red-400 break-words">
                  {mintError.message}
                </p>
              )}
            </>
          )}
        </>
      )}
    </div>
  );
}
