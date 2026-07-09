"use client";

import { useState } from "react";
import Link from "next/link";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { ArrowDown, ArrowUp, ArrowUpDown, Plus, Search } from "lucide-react";

import { AppTopbar } from "@/components/app/app-topbar";
import { StatusBadge } from "@/components/applications/status-badge";
import {
  StatusFilter,
  type StatusFilterValue,
} from "@/components/applications/status-filter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { listApplications } from "@/lib/api";
import { formatDate, formatSalaryRange } from "@/lib/format";
import { useDebounce } from "@/lib/use-debounce";
import type { ApplicationSortField, SortOrder } from "@/types";
import { useRouter } from "next/navigation";

const PAGE_SIZE = 10;

export default function ApplicationsPage() {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<StatusFilterValue>("all");
  const [sortBy, setSortBy] = useState<ApplicationSortField>("created_at");
  const [order, setOrder] = useState<SortOrder>("desc");
  const [page, setPage] = useState(1);
  const router = useRouter();

  const debouncedSearch = useDebounce(search, 350);

  const { data, isPending, isError, error, isPlaceholderData } = useQuery({
    queryKey: [
      "applications",
      { search: debouncedSearch, status, sortBy, order, page, size: PAGE_SIZE },
    ],
    queryFn: () =>
      listApplications({
        search: debouncedSearch || undefined,
        status: status === "all" ? undefined : status,
        sort_by: sortBy,
        order,
        page,
        size: PAGE_SIZE,
      }),
    placeholderData: keepPreviousData,
  });

  const items = data?.items ?? [];
  const total = data?.total ?? 0;
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const hasFilters = debouncedSearch !== "" || status !== "all";

  // Any filter change must reset to page 1 — otherwise you could be stranded
  // on page 3 of a result set that now only has 1 page. These run in event
  // handlers (not effects), so synchronous setState here is fine.
  function handleSearchChange(value: string) {
    setSearch(value);
    setPage(1);
  }

  function handleStatusChange(value: StatusFilterValue) {
    setStatus(value);
    setPage(1);
  }

  function handleSort(field: ApplicationSortField) {
    if (sortBy === field) {
      setOrder((o) => (o === "asc" ? "desc" : "asc")); // same column: flip direction
    } else {
      setSortBy(field); // new column: default to ascending
      setOrder("asc");
    }
    setPage(1);
  }

  return (
    <>
      <AppTopbar title="Applications" />

      <main className="flex-1 space-y-4 p-6">
        {/* Controls */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative w-full max-w-sm">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={search}
              onChange={(e) => handleSearchChange(e.target.value)}
              placeholder="Search company or role…"
              className="pl-9"
            />
          </div>
          <div className="flex items-center gap-3">
            <StatusFilter value={status} onChange={handleStatusChange} />
            <Button asChild>
              <Link href="/applications/new">
                <Plus className="h-4 w-4" /> New application
              </Link>
            </Button>
          </div>
        </div>

        {/* Table */}
        <div className="rounded-lg border">
          <table className="w-full text-sm">
            <thead className="border-b bg-muted/50 text-left text-muted-foreground">
              <tr>
                <SortableHeader
                  label="Company"
                  field="company"
                  sortBy={sortBy}
                  order={order}
                  onSort={handleSort}
                />
                <SortableHeader
                  label="Role"
                  field="job_title"
                  sortBy={sortBy}
                  order={order}
                  onSort={handleSort}
                />
                <th className="px-4 py-3 font-medium">Status</th>
                <SortableHeader
                  label="Salary"
                  field="salary_min"
                  sortBy={sortBy}
                  order={order}
                  onSort={handleSort}
                />
                <SortableHeader
                  label="Applied"
                  field="applied_at"
                  sortBy={sortBy}
                  order={order}
                  onSort={handleSort}
                />
              </tr>
            </thead>
            <tbody>
              {isPending ? (
                <StateRow>Loading…</StateRow>
              ) : isError ? (
                <StateRow className="text-destructive">
                  {error.message}
                </StateRow>
              ) : items.length === 0 ? (
                <StateRow>
                  {hasFilters
                    ? "No applications match your filters."
                    : "No applications yet."}
                </StateRow>
              ) : (
                items.map((app) => (
                  <tr
                    key={app.id}
                    onClick={() => router.push(`/applications/${app.id}`)}
                    className="border-b last:border-0 hover:bg-muted/40"
                  >
                    <td className="px-4 py-3 font-medium">{app.company}</td>
                    <td className="px-4 py-3">{app.job_title}</td>
                    <td className="px-4 py-3">
                      <StatusBadge status={app.status} />
                    </td>
                    <td className="px-4 py-3">
                      {formatSalaryRange(app.salary_min, app.salary_max)}
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">
                      {formatDate(app.applied_at)}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="flex items-center justify-between text-sm text-muted-foreground">
          <span>{total} total</span>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              disabled={page <= 1}
              onClick={() => setPage((p) => p - 1)}
            >
              Previous
            </Button>
            <span>
              Page {page} of {totalPages}
            </span>
            <Button
              variant="outline"
              size="sm"
              disabled={isPlaceholderData || page >= totalPages}
              onClick={() => setPage((p) => p + 1)}
            >
              Next
            </Button>
          </div>
        </div>
      </main>
    </>
  );
}

// --- small local helpers ---

function SortableHeader({
  label,
  field,
  sortBy,
  order,
  onSort,
}: {
  label: string;
  field: ApplicationSortField;
  sortBy: ApplicationSortField;
  order: SortOrder;
  onSort: (field: ApplicationSortField) => void;
}) {
  const active = sortBy === field;
  return (
    <th className="px-4 py-3 font-medium">
      <button
        type="button"
        onClick={() => onSort(field)}
        className="inline-flex items-center gap-1 hover:text-foreground"
      >
        {label}
        {active ? (
          order === "asc" ? (
            <ArrowUp className="h-3.5 w-3.5" />
          ) : (
            <ArrowDown className="h-3.5 w-3.5" />
          )
        ) : (
          <ArrowUpDown className="h-3.5 w-3.5 opacity-40" />
        )}
      </button>
    </th>
  );
}

function StateRow({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <tr>
      <td
        colSpan={5}
        className={`px-4 py-10 text-center text-muted-foreground ${className ?? ""}`}
      >
        {children}
      </td>
    </tr>
  );
}
