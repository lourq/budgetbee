"use client";

import { authClient } from "@/lib/auth-client";
import { bearerHeader } from "@/lib/bearer";
import { db } from "@/lib/db";
import { useStore } from "@/lib/store/store";
import { cn } from "@/lib/utils";
import { useQuery } from "@tanstack/react-query";
import { endOfMonth, format, isSameDay, startOfMonth } from "date-fns";
import React from "react";
import { DayPicker } from "react-day-picker";
import { SubscriptionDialog } from "./subscription-dialog";

export function SubscriptionCalendar() {
	const { modal_subscription_set_open, modal_subscription_set_date } =
		useStore();
	const openSubscriptionModal = (date: Date) => {
		modal_subscription_set_open(true);
		modal_subscription_set_date(date);
	};

	const [month, setMonth] = React.useState(new Date());
	return (
		<div className="p-8">
			<SubscriptionDialog />
			<DayPicker
				month={month}
				onMonthChange={setMonth}
				captionLayout="dropdown"
				components={{
					HeadRow: () => {
						return (
							<tr className="bg-muted">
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

					Caption: ({ displayMonth }) => {
						return (
							<div className="flex items-center justify-between px-2 py-1">
								<p className="text-lg font-semibold">
									{format(displayMonth, "MMMM yyyy")}
								</p>
							</div>
						);
					},

					Day: props => {
						const { displayMonth, date } = props;

						const { data: authData } = authClient.useSession();
						const { data: subscriptions, isLoading } = useQuery({
							queryKey: ["subscriptions", "calendar", month],
							queryFn: async () => {
								if (
									!authData ||
									!authData.user ||
									!authData.user.id
								)
									return [];

								const res = await db(
									await bearerHeader(),
								).rpc("get_subscriptions_in_range", {
									p_start_date: format(
										startOfMonth(month),
										"yyyy-MM-dd",
									),
									p_end_date: format(
										endOfMonth(month),
										"yyyy-MM-dd",
									),
								});

								if (res.error) throw res.error;
								return res.data;
							},
							enabled: !!authData?.user,
						});

						const daySubscriptions =
							subscriptions?.filter(s =>
								isSameDay(new Date(s.due_date), date),
							) || [];

						const isOutside =
							displayMonth.getMonth() !== date.getMonth();
						return (
							<div
								aria-disabled={isOutside}
								className={cn(
									"bg-background h-full w-full p-2 hover:brightness-125",
									isOutside ? "bg-muted/20" : "",
								)}
								onClick={() => openSubscriptionModal(date)}>
								<p
									className={cn(
										"w-full text-right",
										isOutside ?
											"text-muted-foreground"
										:	"",
									)}>
									{format(date, "dd")}
								</p>
								<div className="mt-2 flex flex-col gap-1">
									{isLoading && (
										<div className="h-4 w-full animate-pulse rounded-md bg-gray-200" />
									)}
									{daySubscriptions.map(s => (
										<div
											key={s.id}
											className="bg-primary/10 text-primary-600 rounded-md px-2 py-1 text-xs">
											{s.title}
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
