"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  ArrowRight,
  BriefcaseBusiness,
  CalendarClock,
  CheckCircle2,
  Sparkles,
} from "lucide-react";

import { ModeToggle } from "@/components/mode-toggle";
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
import { ApiError, login, setToken } from "@/lib/api";

const loginSchema = z.object({
  email: z.string().email("Enter a valid email address"),
  password: z.string().min(1, "Password is required"),
});

type LoginValues = z.infer<typeof loginSchema>;

export default function LoginPage() {
  const router = useRouter();
  const [serverError, setServerError] = useState<string | null>(null);

  const form = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  async function onSubmit(values: LoginValues) {
    setServerError(null);

    try {
      const token = await login(values.email, values.password);
      setToken(token.access_token);
      router.push("/");
    } catch (err) {
      if (err instanceof ApiError) {
        setServerError(
          err.status === 401 ? "Invalid email or password." : err.message,
        );
      } else {
        setServerError("Something went wrong. Please try again.");
      }
    }
  }

  return (
    <main className="relative min-h-screen overflow-hidden bg-[#f4f6f8] text-slate-950 dark:bg-slate-950 dark:text-white">
      <div className="absolute right-6 top-6 z-20">
        <ModeToggle />
      </div>

      <div className="absolute inset-0 opacity-80">
        <div className="absolute left-8 top-10 w-72 rounded-lg border bg-white p-4 shadow-sm dark:border-white/10 dark:bg-white/10">
          <div className="mb-4 flex items-center justify-between">
            <p className="text-sm font-medium">Applications</p>
            <span className="rounded-full bg-blue-100 px-2 py-1 text-xs font-medium text-blue-700">
              42 total
            </span>
          </div>
          <div className="space-y-3">
            <MockRow company="Stripe" role="Frontend Engineer" status="Interview" />
            <MockRow company="Shopify" role="Full Stack Developer" status="Applied" />
            <MockRow company="Notion" role="Product Engineer" status="Offer" />
          </div>
        </div>

        <div className="absolute right-20 top-28 w-80 rounded-lg border bg-white p-4 shadow-sm dark:border-white/10 dark:bg-white/10">
          <div className="mb-4 flex items-center gap-2">
            <CalendarClock className="h-4 w-4 text-blue-600" />
            <p className="text-sm font-medium">Upcoming reminders</p>
          </div>
          <div className="space-y-3">
            <MockReminder title="Follow up with Shopify" time="Tomorrow" />
            <MockReminder title="Prepare Stripe interview" time="Thu, 10:30 AM" />
          </div>
        </div>

        <div className="absolute bottom-16 left-20 w-80 rounded-lg border bg-white p-4 shadow-sm dark:border-white/10 dark:bg-white/10">
          <div className="mb-4 flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-blue-600" />
            <p className="text-sm font-medium">AI answer draft</p>
          </div>
          <p className="text-sm leading-6 text-slate-600 dark:text-white/70">
            I am interested in this role because it combines product-focused
            engineering with scalable frontend systems.
          </p>
        </div>

        <div className="absolute bottom-24 right-16 w-72 rounded-lg border bg-white p-4 shadow-sm dark:border-white/10 dark:bg-white/10">
          <p className="mb-4 text-sm font-medium">Monthly activity</p>
          <div className="flex h-28 items-end gap-2">
            <MockBar height="35%" />
            <MockBar height="52%" />
            <MockBar height="44%" />
            <MockBar height="70%" />
            <MockBar height="88%" active />
            <MockBar height="61%" />
          </div>
        </div>
      </div>

      <div className="absolute inset-0 bg-white/55 backdrop-blur-[2px] dark:bg-slate-950/70" />

      <section className="relative z-10 flex min-h-screen items-center justify-center px-6 py-12">
        <div className="w-full max-w-md">
          <div className="mb-6 flex justify-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-slate-950 text-white shadow-sm dark:bg-white dark:text-slate-950">
              <BriefcaseBusiness className="h-6 w-6" />
            </div>
          </div>

          <div className="rounded-2xl border bg-white/90 p-8 shadow-xl shadow-slate-900/10 backdrop-blur dark:border-white/10 dark:bg-white/10">
            <div className="mb-8 text-center">
              <p className="text-sm font-medium text-blue-600 dark:text-blue-300">
                JobTrackAI
              </p>
              <h1 className="mt-2 text-3xl font-semibold tracking-tight">
                Welcome back
              </h1>
              <p className="mt-2 text-sm text-slate-500 dark:text-white/60">
                Sign in to manage your job search pipeline.
              </p>
            </div>

            <Form {...form}>
              <form
                onSubmit={form.handleSubmit(onSubmit)}
                className="space-y-4"
              >
                <FormField
                  control={form.control}
                  name="email"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Email address</FormLabel>
                      <FormControl>
                        <Input
                          type="email"
                          placeholder="you@example.com"
                          autoComplete="email"
                          suppressHydrationWarning
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="password"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Password</FormLabel>
                      <FormControl>
                        <Input
                          type="password"
                          placeholder="Enter your password"
                          autoComplete="current-password"
                          suppressHydrationWarning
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

                <Button
                  type="submit"
                  className="h-10 w-full gap-2"
                  disabled={form.formState.isSubmitting}
                >
                  {form.formState.isSubmitting ? "Signing in..." : "Sign in"}
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </form>
            </Form>

            <div className="mt-6 flex items-center justify-center gap-2 text-sm text-slate-500 dark:text-white/60">
              <span>No account?</span>
              <Link
                href="/register"
                className="font-medium text-slate-950 underline-offset-4 hover:underline dark:text-white"
              >
                Create one
              </Link>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}

function MockRow({
  company,
  role,
  status,
}: {
  company: string;
  role: string;
  status: string;
}) {
  return (
    <div className="flex items-center justify-between rounded-lg border bg-slate-50 px-3 py-2 dark:border-white/10 dark:bg-white/5">
      <div>
        <p className="text-sm font-medium">{company}</p>
        <p className="text-xs text-slate-500 dark:text-white/55">{role}</p>
      </div>
      <span className="rounded-full bg-slate-900 px-2 py-1 text-xs font-medium text-white dark:bg-white dark:text-slate-950">
        {status}
      </span>
    </div>
  );
}

function MockReminder({ title, time }: { title: string; time: string }) {
  return (
    <div className="flex items-center gap-3 rounded-lg border bg-slate-50 px-3 py-2 dark:border-white/10 dark:bg-white/5">
      <CheckCircle2 className="h-4 w-4 text-emerald-600" />
      <div>
        <p className="text-sm font-medium">{title}</p>
        <p className="text-xs text-slate-500 dark:text-white/55">{time}</p>
      </div>
    </div>
  );
}

function MockBar({
  height,
  active = false,
}: {
  height: string;
  active?: boolean;
}) {
  return (
    <div
      className={
        active
          ? "w-full rounded-t-md bg-blue-600"
          : "w-full rounded-t-md bg-blue-100 dark:bg-white/15"
      }
      style={{ height }}
    />
  );
}