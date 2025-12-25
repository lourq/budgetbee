"use client";

import { useStore } from "@/lib/store/store";
import { Button } from "@budgetbee/ui/core/button";
import { Plus } from "lucide-react";

export function CreateSubscriptionButton() {
	const { modal_subscription_set_open, modal_subscription_set_date } =
		useStore();

	const handleOpen = () => {
		modal_subscription_set_date(new Date());
		modal_subscription_set_open(true);
	};

	return (
		<Button onClick={handleOpen} className="gap-2">
			<Plus className="h-4 w-4" />
			Create Subscription
		</Button>
	);
}
