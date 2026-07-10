"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

import { AppTopbar } from "@/components/app/app-topbar";
import { Button } from "@/components/ui/button";
import { ApiError } from "@/lib/api";
import { useCreateApplication } from "@/queries/applications";
import {
  ApplicationForm,
  createDefaults,
  toCreatePayload,
  type ApplicationFormValues,
} from "@/components/applications/application-form";

export default function NewApplicationPage() {
  const router = useRouter();
  const [serverError, setServerError] = useState<string | null>(null);
  const mutation = useCreateApplication();

  function onSubmit(values: ApplicationFormValues) {
    setServerError(null);
    mutation.mutate(toCreatePayload(values), {
      onSuccess: () => router.push("/applications"),
      onError: (err) =>
        setServerError(
          err instanceof ApiError
            ? err.message
            : "Failed to create application.",
        ),
    });
  }

  return (
    <>
      <AppTopbar title="New application" />
      <main className="flex-1 p-6">
        <Button variant="ghost" size="sm" asChild className="mb-4 gap-2">
          <Link href="/applications">
            <ArrowLeft className="h-4 w-4" /> Back to applications
          </Link>
        </Button>
        <ApplicationForm
          defaultValues={createDefaults()}
          onSubmit={onSubmit}
          submitting={mutation.isPending}
          submitLabel="Create application"
          serverError={serverError}
        />
      </main>
    </>
  );
}
