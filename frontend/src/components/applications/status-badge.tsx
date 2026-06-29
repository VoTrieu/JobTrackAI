import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { ApplicationStatus } from "@/types";

// Status color scheme (locked in the design direction):
// applied=blue, interview=amber, offer=green, rejected=red.
const STATUS_STYLES: Record<ApplicationStatus, string> = {
  applied: "bg-blue-100 text-blue-700 dark:bg-blue-500/15 dark:text-blue-300",
  interview:
    "bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300",
  offer:
    "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300",
  rejected: "bg-red-100 text-red-700 dark:bg-red-500/15 dark:text-red-300",
};

const STATUS_LABELS: Record<ApplicationStatus, string> = {
  applied: "Applied",
  interview: "Interview",
  offer: "Offer",
  rejected: "Rejected",
};

export function StatusBadge({ status }: { status: ApplicationStatus }) {
  return (
    <Badge className={cn("capitalize", STATUS_STYLES[status])}>
      {STATUS_LABELS[status]}
    </Badge>
  );
}
