"use client";

import { useStore } from "@/lib/store/store";
import { isSubscriptionDueOnDate, type Subscription } from "@/lib/subscriptions";
import { getDb } from "@budgetbee/core/db";
import { useQuery } from "@tanstack/react-query";
import { authClient } from "@budgetbee/core/auth-client";
import {
    Sheet,
    SheetContent,
    SheetDescription,
    SheetHeader,
    SheetTitle,
} from "@budgetbee/ui/core/sheet";
import { format } from "date-fns";
import { Loader2 } from "lucide-react";
import Image from "next/image";

export function DayDetailsSheet() {
    const {
        sheet_subscription_details_open,
        sheet_subscription_details_set_open,
        sheet_subscription_details_date,
    } = useStore();

    const { data: session } = authClient.useSession();

    const { data: subscriptions, isLoading } = useQuery({
        queryKey: ["subscriptions", session?.user?.id],
        queryFn: async () => {
			if (!session?.user?.id) return [];
            const db = await getDb();
            const { data, error } = await db.from("subscriptions").select("*").eq("user_id", session.user.id);
            if (error) throw error;
            return data as unknown as Subscription[];
        },
        enabled: !!session?.user?.id,
    });

    const activeSubscriptions =
        subscriptions && sheet_subscription_details_date
            ? subscriptions.filter((sub) =>
                  isSubscriptionDueOnDate(sub, sheet_subscription_details_date)
              )
            : [];

    return (
        <Sheet
            open={sheet_subscription_details_open}
            onOpenChange={sheet_subscription_details_set_open}
        >
            <SheetContent>
                <SheetHeader>
                    <SheetTitle>
                        {sheet_subscription_details_date
                            ? format(sheet_subscription_details_date, "MMMM do, yyyy")
                            : "Details"}
                    </SheetTitle>
                    <SheetDescription>
                        Subscriptions due on this day.
                    </SheetDescription>
                </SheetHeader>

                <div className="mt-6 flex flex-col gap-4">
                    {isLoading ? (
                        <div className="flex justify-center p-4">
                            <Loader2 className="h-6 w-6 animate-spin" />
                        </div>
                    ) : (
                        <>
                            {activeSubscriptions.length === 0 ? (
                                <p className="text-muted-foreground text-center">
                                    No subscriptions due today.
                                </p>
                            ) : (
                                activeSubscriptions.map((sub) => (
                                    <div
                                        key={sub.id}
                                        className="bg-card flex items-center justify-between rounded-lg border p-4 shadow-sm"
                                    >
                                        <div className="flex items-center gap-3">
                                            {sub.logo_url && (
                                                <Image
                                                    src={sub.logo_url}
                                                    alt={sub.title}
                                                    width={32}
                                                    height={32}
                                                    className="rounded-full"
                                                />
                                            )}
                                            <div>
                                                <h4 className="font-medium">
                                                    {sub.title}
                                                </h4>
                                                <p className="text-muted-foreground text-sm uppercase">
                                                    {sub.period}
                                                </p>
                                            </div>
                                        </div>
                                        <div className="font-semibold">
                                            {new Intl.NumberFormat("en-US", {
                                                style: "currency",
                                                currency: sub.currency || "USD",
                                            }).format(sub.amount)}
                                        </div>
                                    </div>
                                ))
                            )}
                        </>
                    )}
                </div>
            </SheetContent>
        </Sheet>
    );
}
