"use client";

import { useStore } from "@/lib/store/store";
import { isSubscriptionDueOnDate, type Subscription } from "@/lib/subscriptions";
import { cn } from "@/lib/utils";
import { authClient } from "@budgetbee/core/auth-client";
import { getDb } from "@budgetbee/core/db";
import { useQuery } from "@tanstack/react-query";
import { format } from "date-fns";
import { DayPicker } from "react-day-picker";
import { DayDetailsSheet } from "./day-details-sheet";
import { SubscriptionDialog } from "./subscription-dialog";

export function SubscriptionCalendar() {
	const {
		modal_subscription_set_open,
		modal_subscription_set_date,
		sheet_subscription_details_set_open,
		sheet_subscription_details_set_date,
	} = useStore();

	const { data: session } = authClient.useSession();

	const { data: subscriptions } = useQuery({
		queryKey: ["subscriptions", session?.user?.id],
		queryFn: async () => {
			if (!session?.user?.id) return [];
			const db = await getDb();
			const { data, error } = await db
				.from("subscriptions")
				.select("*")
				.eq("user_id", session.user.id);
			if (error) throw error;
			return data as unknown as Subscription[];
		},
		enabled: !!session?.user?.id,
	});

	const openDetailsSheet = (date: Date) => {
		sheet_subscription_details_set_date(date);
		sheet_subscription_details_set_open(true);
	};

	return (
		<div className="p-8 bg-red-200/10">
			<SubscriptionDialog />
			<DayDetailsSheet />
			<DayPicker
				className="grid grid-cols-7"
				captionLayout="dropdown"
				disableNavigation
				components={{
					Weekdays: () => {
						return (
							<tr className="bg-muted w-full">
								{[
									"Sun",
									"Mon",
									"Tue",
									"Wed",
									"Thu",
									"Fri",
									"Sat",
								].map((day, i) => (
									<th
										key={i}
										className="w-1/7 border-r px-2 py-1 text-right text-xs font-normal">
										{day}
									</th>
								))}
							</tr>
						);
					},

					MonthCaption: () => <>A list of all your subscriptions</>,

					Day: (props: any) => {
						const { displayMonth, date } = props;
						const isOutside =
							displayMonth?.getMonth() !== date?.getMonth();

						const hasSubscriptions =
							subscriptions?.some(sub =>
								isSubscriptionDueOnDate(sub, date),
							) ?? false;
						
						const count = subscriptions?.filter(sub => isSubscriptionDueOnDate(sub, date)).length ?? 0;

						return (
							<div
								aria-disabled={isOutside}
								className={cn(
									"bg-red-500 col-span-1 h-full min-h-[100px] w-full p-2 transition-colors hover:bg-muted/50 cursor-pointer border-b border-r relative",
									isOutside ? "bg-muted/20" : "",
								)}
								onClick={() => openDetailsSheet(date)}>
								<p
									className={cn(
										"w-full text-right text-sm",
										isOutside ?
											"text-muted-foreground"
										:	"font-medium",
									)}>
									{date ? format(date, "d") : "No date"}
								</p>
								<div className="mt-2 flex flex-col gap-1">
									{subscriptions
										?.filter(sub => isSubscriptionDueOnDate(sub, date))
										.map(sub => (
											<div
												key={sub.id}
												className="truncate rounded bg-primary/10 px-1 py-0.5 text-[10px] text-primary">
												{sub.title}
											</div>
										))}
								</div>
							</div>
						);
					},
				}}
			/>
		</div>
	);
}
