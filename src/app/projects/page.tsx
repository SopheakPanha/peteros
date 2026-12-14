import { Desktop } from "@/components/os/Desktop";
import { appMetadata } from "@/lib/seo";

export const metadata = appMetadata("projects");

export default function Page() {
  return <Desktop seed={{ app: "projects", props: { location: { kind: "projects" } } }} />;
}
