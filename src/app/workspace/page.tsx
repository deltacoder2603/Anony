import type { Metadata } from "next";
import { AnonyWorkspace } from "@/components/workspace/anony-workspace";

export const metadata: Metadata = {
  title: "Workspace",
  description: "Make your prompts safer before sharing them with AI.",
};

export default function WorkspacePage() {
  return (
    <div className="mx-auto w-full max-w-6xl px-5 py-10 sm:px-6 sm:py-12">
      <AnonyWorkspace />
    </div>
  );
}
