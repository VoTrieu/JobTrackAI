"use client";

import { AppTopbar } from "@/components/app/app-topbar";
import { StatusBadge } from "@/components/applications/status-badge";
import { Button } from "@/components/ui/button";
import { ApiError, getApplication } from "@/lib/api";
import { formatDate, formatSalaryRange } from "@/lib/format";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, ExternalLink } from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";

export default function ApplicationDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { data, isPending, isError, error } = useQuery({
    queryKey: ["application", id],
    queryFn: () => getApplication(id),
    retry: (count, err) =>
      !(err instanceof ApiError && err.status === 404) && count < 1,
  });

  const notFound = isError && error instanceof ApiError && error.status === 404;

  return (
    <>
      <AppTopbar title="Application Detail" />

      <main className="flex-1 p-6">
        <Button variant="ghost" size="sm" asChild className="mb-4 gap-2">
          <Link href="/applications">
            <ArrowLeft className="h-4 w-4" /> Back to applications
          </Link>
        </Button>

        {isPending ? (
          <p className="text-muted-foreground">Loading...</p>
        ) : notFound ? (
          <p className="text-muted-foreground">
            This application does not exist or is not yours.
          </p>
        ) : isError ? (
          <p className="text-destructive">{error.message}</p>
        ) : (
          <div className="max-w-2xl rounded-lg border">
            {/* Header */}
            <div className="flex items-start justify-between gap-4 border-b p-6">
              <div>
                <h2 className="text-xl font-semibold">{data.job_title}</h2>
                <p className="text-muted-foreground">{data.company}</p>
              </div>
              <StatusBadge status={data.status} />
            </div>

            {/* Fields */}
            <dl className="grid grid-cols-1 gap-x-6 gap-y-4 p-6 sm:grid-cols-2">
              <DetailRow label="Location" value={data.location ?? "—"} />
              <DetailRow
                label="Salary"
                value={formatSalaryRange(data.salary_min, data.salary_max)}
              />
              <DetailRow
                label="Applied on"
                value={formatDate(data.applied_at)}
              />
              <DetailRow label="Deadline" value={formatDate(data.deadline)} />
              <DetailRow
                label="Job link"
                value={
                  data.job_link ? (
                    <a
                      href={data.job_link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-primary hover:underline"
                    >
                      Open <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  ) : (
                    "—"
                  )
                }
              />
              <DetailRow label="Created" value={formatDate(data.created_at)} />
              {data.notes && (
                <div className="sm:col-span-2">
                  <dt className="text-sm text-muted-foreground">Notes</dt>
                  <dd className="mt-1 whitespace-pre-wrap">{data.notes}</dd>
                </div>
              )}
            </dl>
          </div>
        )}
      </main>
    </>
  );
}

function DetailRow({
  label,
  value,
}: {
  label: string;
  value: React.ReactNode;
}) {
  return (
    <div>
      <dt className="text-sm text-muted-foreground">{label}</dt>
      <dd className="mt-1">{value}</dd>
    </div>
  );
}
