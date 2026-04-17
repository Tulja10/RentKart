import type { RentalStatus, DepositStatus } from "@/lib/mockData";
import { cn } from "@/lib/utils";

const rentalConfig: Record<RentalStatus, string> = {
  REQUESTED: "bg-warning/10 text-warning-foreground border border-warning/20",
  APPROVED: "bg-info/10 text-info border border-info/20",
  INSPECTION: "bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-blue-300 border-blue-200",
  BORROWED: "bg-primary/10 text-primary border border-primary/20",
  RETURNED: "bg-success/10 text-success border border-success/20",
  COMPLETED: "bg-gray-100 text-gray-700 border-gray-200",
  CANCELLED: "bg-red-100 text-red-700 border-red-200",
  DAMAGED: "bg-red-100 text-red-700 border-red-200",
  DISPUTED: "bg-orange-100 text-orange-700 border-orange-200",
  REJECTED: "bg-red-100 text-red-700 border-red-200",
};

const depositConfig: Record<DepositStatus, string> = {
  LOCKED: "bg-warning/10 text-warning-foreground border border-warning/20",
  DEDUCTED: "bg-destructive/10 text-destructive border border-destructive/20",
  RELEASED: "bg-success/10 text-success border border-success/20",
};

export function RentalStatusBadge({ status }: { status: RentalStatus }) {
  return (
    <span className={cn("inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold", rentalConfig[status])}>
      {status}
    </span>
  );
}

export function DepositStatusBadge({ status }: { status: DepositStatus }) {
  return (
    <span className={cn("inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold", depositConfig[status])}>
      Deposit: {status}
    </span>
  );
}
