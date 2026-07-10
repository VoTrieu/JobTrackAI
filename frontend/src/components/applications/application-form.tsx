"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";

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
import type {
  ApplicationStatus,
  JobApplication,
  JobApplicationCreate,
  JobApplicationUpdate,
} from "@/types";

const STATUS_OPTIONS: { value: ApplicationStatus; label: string }[] = [
  { value: "applied", label: "Applied" },
  { value: "interview", label: "Interview" },
  { value: "offer", label: "Offer" },
  { value: "rejected", label: "Rejected" },
];

export const applicationFormSchema = z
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

export type ApplicationFormValues = z.infer<typeof applicationFormSchema>;

// Fresh defaults for the create form (today's date each time it's called).
export function createDefaults(): ApplicationFormValues {
  return {
    company: "",
    job_title: "",
    location: "",
    salary_min: "",
    salary_max: "",
    status: "applied",
    deadline: "",
    job_link: "",
    notes: "",
    applied_at: new Date().toISOString().slice(0, 10),
  };
}

// Pre-fill the edit form from an existing record (numbers/dates → strings).
export function applicationToFormValues(
  app: JobApplication,
): ApplicationFormValues {
  return {
    company: app.company,
    job_title: app.job_title,
    location: app.location ?? "",
    salary_min: app.salary_min?.toString() ?? "",
    salary_max: app.salary_max?.toString() ?? "",
    status: app.status,
    deadline: app.deadline ?? "",
    job_link: app.job_link ?? "",
    notes: app.notes ?? "",
    applied_at: app.applied_at,
  };
}

// CREATE: blanks omitted (undefined) → backend applies defaults.
export function toCreatePayload(
  v: ApplicationFormValues,
): JobApplicationCreate {
  const blank = (s: string) => (s.trim() === "" ? undefined : s.trim());
  return {
    company: v.company.trim(),
    job_title: v.job_title.trim(),
    location: blank(v.location),
    salary_min: v.salary_min === "" ? undefined : Number(v.salary_min),
    salary_max: v.salary_max === "" ? undefined : Number(v.salary_max),
    status: v.status,
    deadline: blank(v.deadline),
    job_link: blank(v.job_link),
    notes: blank(v.notes),
    applied_at: blank(v.applied_at),
  };
}

// UPDATE: blanks become null → backend CLEARS the field (PATCH semantics).
export function toUpdatePayload(
  v: ApplicationFormValues,
): JobApplicationUpdate {
  const blank = (s: string) => (s.trim() === "" ? null : s.trim());
  return {
    company: v.company.trim(),
    job_title: v.job_title.trim(),
    location: blank(v.location),
    salary_min: v.salary_min === "" ? null : Number(v.salary_min),
    salary_max: v.salary_max === "" ? null : Number(v.salary_max),
    status: v.status,
    deadline: blank(v.deadline),
    job_link: blank(v.job_link),
    notes: blank(v.notes),
    applied_at: v.applied_at,
  };
}

export function ApplicationForm({
  defaultValues,
  onSubmit,
  submitting,
  submitLabel,
  serverError,
}: {
  defaultValues: ApplicationFormValues;
  onSubmit: (values: ApplicationFormValues) => void;
  submitting: boolean;
  submitLabel: string;
  serverError: string | null;
}) {
  const form = useForm<ApplicationFormValues>({
    resolver: zodResolver(applicationFormSchema),
    defaultValues,
  });

  return (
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
                  <Input type="number" min={0} placeholder="80000" {...field} />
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

        <Button type="submit" disabled={submitting}>
          {submitting ? "Saving…" : submitLabel}
        </Button>
      </form>
    </Form>
  );
}
