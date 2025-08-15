import { DisplayDropdown } from "@/components/display";
import { EntriesTable } from "@/components/entries-table";
import { FilterDialog } from "@/components/filter";
import { FilterClear } from "@/components/filter/filter-clear";
import { FilterPills } from "@/components/filter/filter-pills";

export default function Page() {
	return (
		<div>
			<div>
				<div className="flex items-start justify-between border-b p-2">
					<div className="flex flex-wrap gap-2">
						<FilterDialog />
						<FilterClear />
						<FilterPills />
					</div>
					<DisplayDropdown />
				</div>
			</div>

			<div className="p-4">
				<EntriesTable />
			</div>
		</div>
	);
}
