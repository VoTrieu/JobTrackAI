"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { ArrowLeft } from "lucide-react";

import { AppTopbar } from "@/components/app/app-topbar";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ApiError, createApplication } from "@/lib/api";
import type { ApplicationStatus, JobApplicationCreate } from "@/types";
import { useCreateApplication } from "@/queries/applications";

const STATUS_OPTIONS: { value: ApplicationStatus; label: string }[] = [
  { value: "applied", label: "Applied" },
  { value: "interview", label: "Interview" },
  { value: "offer", label: "Offer" },
  { value: "rejected", label: "Rejected" },
];

// Every field is a string in the form (that's what inputs hold). We validate as
// strings, then convert to the API payload in `toPayload` on submit. Keeping the
// schema's input and output types identical avoids RHF/Zod transform type clashes.
const createSchema = z
  .object({
    company: z.string().min(1, "Company is required").max(255),
    job_title: z.string().min(1, "Job title is required").max(255),
    location: z.string().max(255),
    salary_min: z.string().regex(/^\d*$/, "Enter a whole number"),
    salary_max: z.string().regex(/^\d*$/, "Enter a whole number"),
    status: z.enum(["applied", "interview", "offer", "rejected"]),
    deadline: z.string(),
    job_link: z.string().max(2048),
    notes: z.string(),
    applied_at: z.string(),
  })
  .refine(
    (v) =>
      v.salary_min === "" ||
      v.salary_max === "" ||
      Number(v.salary_max) >= Number(v.salary_min),
    { message: "Max salary must be ≥ min salary", path: ["salary_max"] },
  );

type CreateFormValues = z.infer<typeof createSchema>;

// Convert validated string form values into the API payload: trim text, drop
// blanks (so optional fields are omitted), and parse salaries to numbers.
function toPayload(v: CreateFormValues): JobApplicationCreate {
  const blankToUndefined = (s: string) => {
    const t = s.trim();
    return t === "" ? undefined : t;
  };
  return {
    company: v.company.trim(),
    job_title: v.job_title.trim(),
    location: blankToUndefined(v.location),
    salary_min: v.salary_min === "" ? undefined : Number(v.salary_min),
    salary_max: v.salary_max === "" ? undefined : Number(v.salary_max),
    status: v.status,
    deadline: blankToUndefined(v.deadline),
    job_link: blankToUndefined(v.job_link),
    notes: blankToUndefined(v.notes),
    applied_at: blankToUndefined(v.applied_at),
  };
}

export default function NewApplicationPage() {
  const router = useRouter();
  const [serverError, setServerError] = useState<string | null>(null);
  const mutation = useCreateApplication();

  const form = useForm<CreateFormValues>({
    resolver: zodResolver(createSchema),
    defaultValues: {
      company: "",
      job_title: "",
      location: "",
      salary_min: "",
      salary_max: "",
      status: "applied",
      deadline: "",
      job_link: "",
      notes: "",
      applied_at: new Date().toISOString().slice(0, 10), // today, YYYY-MM-DD
    },
  });

  function onSubmit(values: CreateFormValues) {
    setServerError(null);
    mutation.mutate(toPayload(values), {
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

        <Form {...form}>
          <form
            onSubmit={form.handleSubmit(onSubmit)}
            className="max-w-2xl space-y-4"
          >
            <div className="grid gap-4 sm:grid-cols-2">
              <FormField
                control={form.control}
                name="company"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Company</FormLabel>
                    <FormControl>
                      <Input placeholder="Stripe" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="job_title"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Job title</FormLabel>
                    <FormControl>
                      <Input placeholder="Frontend Engineer" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="location"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Location</FormLabel>
                  <FormControl>
                    <Input placeholder="Remote / San Francisco" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="grid gap-4 sm:grid-cols-2">
              <FormField
                control={form.control}
                name="salary_min"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Salary min</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        min={0}
                        placeholder="80000"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="salary_max"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Salary max</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        min={0}
                        placeholder="120000"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <FormField
                control={form.control}
                name="status"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Status</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger className="w-full">
                          <SelectValue />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {STATUS_OPTIONS.map((o) => (
                          <SelectItem key={o.value} value={o.value}>
                            {o.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="applied_at"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Applied on</FormLabel>
                    <FormControl>
                      <Input type="date" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="deadline"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Deadline</FormLabel>
                  <FormControl>
                    <Input type="date" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="job_link"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Job link</FormLabel>
                  <FormControl>
                    <Input placeholder="https://…" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="notes"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Notes</FormLabel>
                  <FormControl>
                    <Textarea
                      rows={4}
                      placeholder="Anything worth remembering…"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {serverError && (
              <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700 dark:border-red-500/20 dark:bg-red-500/10 dark:text-red-300">
                {serverError}
              </p>
            )}

            <div className="flex gap-3">
              <Button type="submit" disabled={mutation.isPending}>
                {mutation.isPending ? "Saving…" : "Create application"}
              </Button>
              <Button type="button" variant="outline" asChild>
                <Link href="/applications">Cancel</Link>
              </Button>
            </div>
          </form>
        </Form>
      </main>
    </>
  );
}
