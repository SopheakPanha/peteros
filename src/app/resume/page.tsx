import { Desktop } from "@/components/os/Desktop";
import { appMetadata } from "@/lib/seo";

export const metadata = appMetadata("resume");

export default function Page() {
  return <Desktop seed={{ app: "resume" }} />;
}
