import { AlertCircle, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

interface SellerStatusPanelProps {
  status?: string | null;
}

// অনুমোদনের অপেক্ষায় থাকা বিক্রেতার বার্তা দেখানো হয়।
function PendingPanel() {
  return (
    <Card className="border-secondary bg-secondary/60 shadow-none">
      <CardContent className="flex items-start gap-3">
        <Clock className="mt-0.5 size-5 shrink-0 text-secondary-foreground" />
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="font-semibold text-secondary-foreground">
              Seller Application Pending Review
            </h2>
            <span className="rounded-full bg-background/80 px-2.5 py-1 text-xs font-semibold text-secondary-foreground">
              Pending
            </span>
          </div>
          <p className="text-sm leading-relaxed text-secondary-foreground">
            Our team is verifying your business details. You can create listings
            after approval.
          </p>
        </div>
      </CardContent>
    </Card>
  );
}

// প্রত্যাখ্যাত আবেদনের জন্য আপাতত নিষ্ক্রিয় বাটন দেখানো হয়।
function RejectedPanel() {
  return (
    <Card className="border-destructive/30 bg-destructive/10 shadow-none">
      <CardContent className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <AlertCircle className="mt-0.5 size-5 shrink-0 text-destructive" />
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="font-semibold text-destructive">
                Seller Verification Rejected
              </h2>
              <span className="rounded-full bg-destructive/10 px-2.5 py-1 text-xs font-semibold text-destructive">
                Action Required
              </span>
            </div>
            <p className="text-sm text-muted-foreground">
              Your seller application was not approved.
            </p>
          </div>
        </div>
        <Button type="button" disabled variant="destructive">
          Update &amp; Reapply
        </Button>
      </CardContent>
    </Card>
  );
}

// বর্তমান sellerStatus অনুযায়ী একটিমাত্র অবস্থা দেখানো হয়।
export function SellerStatusPanel({ status }: SellerStatusPanelProps) {
  if (status === "rejected") {
    return <RejectedPanel />;
  }

  if (status !== "approved") {
    return <PendingPanel />;
  }

  return null;
}
