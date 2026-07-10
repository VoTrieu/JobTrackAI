"use client";

import { AppTopbar } from "@/components/app/app-topbar";
import { StatusBadge } from "@/components/applications/status-badge";
import { Button } from "@/components/ui/button";
import { ApiError } from "@/lib/api";
import { formatDate, formatSalaryRange } from "@/lib/format";
import { ArrowLeft, ExternalLink } from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useRouter } from "next/navigation";
import { Pencil, Trash2 } from "lucide-react";
import {
  useApplicationQuery,
  useDeleteApplication,
} from "@/queries/applications";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

export default function ApplicationDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { data, isPending, isError, error } = useApplicationQuery(id);
  const router = useRouter();
  const del = useDeleteApplication();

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

              <div className="flex items-center gap-2">
                <StatusBadge status={data.status} />
                <Button variant="outline" size="sm" asChild className="gap-1.5">
                  <Link href={`/applications/${id}/edit`}>
                    <Pencil className="h-3.5 w-3.5" /> Edit
                  </Link>
                </Button>
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button
                      variant="outline"
                      size="sm"
                      className="gap-1.5 text-destructive"
                    >
                      <Trash2 className="h-3.5 w-3.5" /> Delete
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>
                        Delete this application?
                      </AlertDialogTitle>
                      <AlertDialogDescription>
                        This permanently removes {data.company} —{" "}
                        {data.job_title}. This can’t be undone.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Cancel</AlertDialogCancel>
                      <AlertDialogAction
                        disabled={del.isPending}
                        onClick={() =>
                          del.mutate(id, {
                            onSuccess: () => router.push("/applications"),
                          })
                        }
                      >
                        {del.isPending ? "Deleting…" : "Delete"}
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </div>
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
