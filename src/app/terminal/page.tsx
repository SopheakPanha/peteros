import { Desktop } from "@/components/os/Desktop";
import { appMetadata } from "@/lib/seo";

export const metadata = appMetadata("terminal");

export default function Page() {
  return <Desktop seed={{ app: "terminal" }} />;
}
