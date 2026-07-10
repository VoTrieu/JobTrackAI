"use client";

import { useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";

import { AppTopbar } from "@/components/app/app-topbar";
import { Button } from "@/components/ui/button";
import { ApiError } from "@/lib/api";
import {
  useApplicationQuery,
  useUpdateApplication,
} from "@/queries/applications";
import {
  ApplicationForm,
  applicationToFormValues,
  toUpdatePayload,
  type ApplicationFormValues,
} from "@/components/applications/application-form";

export default function EditApplicationPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [serverError, setServerError] = useState<string | null>(null);

  const { data, isPending, isError, error } = useApplicationQuery(id);
  const mutation = useUpdateApplication(id);

  function onSubmit(values: ApplicationFormValues) {
    setServerError(null);
    mutation.mutate(toUpdatePayload(values), {
      onSuccess: () => router.push(`/applications/${id}`),
      onError: (err) =>
        setServerError(
          err instanceof ApiError
            ? err.message
            : "Failed to update application.",
        ),
    });
  }

  const notFound = isError && error instanceof ApiError && error.status === 404;

  return (
    <>
      <AppTopbar title="Edit application" />
      <main className="flex-1 p-6">
        <Button variant="ghost" size="sm" asChild className="mb-4 gap-2">
          <Link href={`/applications/${id}`}>
            <ArrowLeft className="h-4 w-4" /> Back
          </Link>
        </Button>

        {isPending ? (
          <p className="text-muted-foreground">Loading…</p>
        ) : notFound ? (
          <p className="text-muted-foreground">
            This application doesn’t exist or isn’t yours.
          </p>
        ) : isError ? (
          <p className="text-destructive">{error.message}</p>
        ) : (
          <ApplicationForm
            defaultValues={applicationToFormValues(data)}
            onSubmit={onSubmit}
            submitting={mutation.isPending}
            submitLabel="Save changes"
            serverError={serverError}
          />
        )}
      </main>
    </>
  );
}
