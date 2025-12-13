import { cn } from "@/lib/utils";
import { cva } from "class-variance-authority";
import React from "react";
import { Badge } from "./ui/badge";

const statusBadgeVariants = cva("", {
	variants: {
		status: {
			paid: "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-400 hover:bg-emerald-100 dark:hover:bg-emerald-900/30 border-emerald-200 dark:border-emerald-800",
			pending:
				"bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400 hover:bg-amber-100 dark:hover:bg-amber-900/30 border-amber-200 dark:border-amber-800",
			overdue:
				"bg-rose-100 text-rose-800 dark:bg-rose-900/30 dark:text-rose-400 hover:bg-rose-100 dark:hover:bg-rose-900/30 border-rose-200 dark:border-rose-800",
			draft: "bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-900/30 border-gray-200 dark:border-gray-800",
		},
	},
	defaultVariants: {
		status: "pending",
	},
});

export type StatusBadgeProps = {
	status: "paid" | "pending" | "overdue";
};

export function StatusBadge({ status }: StatusBadgeProps) {
	const baseBadgeVariant =
		status === "paid" || status === "overdue" ? "outline" : "outline";

	return (
		<Badge
			variant={baseBadgeVariant}
			className={cn(
				"capitalize shadow-none",
				statusBadgeVariants({ status }),
			)}>
			{status}
		</Badge>
	);
}
