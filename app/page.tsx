import JournalShell from "@/components/JournalShell";
import { getDefaultContent } from "@/lib/default-content";

export const dynamic = "force-static";

export default function Page() {
  return (
    <JournalShell
      initialContent={{ content: getDefaultContent(), updatedAt: null, source: "default" }}
      initiallyUnlocked={false}
    />
  );
}
