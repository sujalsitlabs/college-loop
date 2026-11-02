import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="space-y-3 py-20 text-center">
      <h1 className="text-2xl font-semibold">Page not found</h1>
      <p className="text-muted-foreground">That campus listing or page does not exist.</p>
      <Button asChild>
        <Link href="/">Back to College Loop</Link>
      </Button>
    </div>
  );
}
