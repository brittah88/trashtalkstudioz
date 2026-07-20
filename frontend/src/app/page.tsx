import { MintPanel } from "./mint-panel";

export default function Home() {
  return (
    <main className="flex-1 flex flex-col items-center justify-center gap-8 px-6 py-16 bg-black text-white">
      <div className="text-center flex flex-col gap-2">
        <h1 className="text-4xl font-bold tracking-tight">TrashTalk Studioz</h1>
        <p className="text-white/60">
          10,000 piece NFT collection, minting on Base.
        </p>
      </div>
      <MintPanel />
    </main>
  );
}
