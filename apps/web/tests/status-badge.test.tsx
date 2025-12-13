import React from "react";
import { StatusBadge } from "@/components/status-badge";
import "@testing-library/jest-dom/vitest";
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

describe("StatusBadge", () => {
	it("should render Paid text", () => {
		render(<StatusBadge status="paid" />);
		expect(screen.getByText("paid")).toBeInTheDocument();
	});

	it("should render Pending text", () => {
		render(<StatusBadge status="pending" />);
		expect(screen.getByText("pending")).toBeInTheDocument();
	});

	it("should render Overdue text", () => {
		render(<StatusBadge status="overdue" />);
		expect(screen.getByText("overdue")).toBeInTheDocument();
	});
});
