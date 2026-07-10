import type {
  JobApplication,
  JobApplicationPage,
  JobApplicationCreate,
  ListApplicationsParams,
  Token,
  User,
  JobApplicationUpdate,
} from "@/types";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL!;

const TOKEN_KEY = "jobtrackai_token";

export function getToken(): string | null {
  if (typeof window === "undefined") return null; // no localStorage on the server
  return localStorage.getItem(TOKEN_KEY);
}

export function setToken(token: string): void {
  localStorage.setItem(TOKEN_KEY, token);
}

export function clearToken(): void {
  localStorage.removeItem(TOKEN_KEY);
}

export class ApiError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

type RequestOptions = Omit<RequestInit, "body"> & {
  body?: unknown;
  auth?: boolean; // attach the Bearer token?
};

async function request<T>(
  path: string,
  options: RequestOptions = {},
): Promise<T> {
  const { body, auth = false, headers, ...rest } = options;

  const finalHeaders: Record<string, string> = {
    "Content-Type": "application/json",
    ...(headers as Record<string, string>),
  };

  if (auth) {
    const token = getToken();
    if (token) finalHeaders["Authorization"] = `Bearer ${token}`;
  }

  const res = await fetch(`${API_BASE_URL}${path}`, {
    ...rest,
    headers: finalHeaders,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  if (!res.ok) {
    let detail = res.statusText;
    try {
      const data = await res.json();
      if (typeof data?.detail === "string") detail = data.detail;
    } catch {
      // body wasn't JSON; keep statusText
    }
    throw new ApiError(res.status, detail);
  }

  if (res.status === 204) return undefined as T;
  return (await res.json()) as T;
}

// ---- auth endpoints ----
export function login(email: string, password: string): Promise<Token> {
  return request<Token>("/auth/login", {
    method: "POST",
    body: { email, password },
  });
}

export function register(email: string, password: string): Promise<User> {
  return request<User>("/auth/register", {
    method: "POST",
    body: { email, password },
  });
}

export function getMe(): Promise<User> {
  return request<User>("/auth/me", { auth: true });
}

// ---- job application endpoints ----
export function listApplications(
  params: ListApplicationsParams = {},
): Promise<JobApplicationPage> {
  const qs = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== null && value !== "") {
      qs.set(key, String(value));
    }
  }
  const query = qs.toString();
  return request<JobApplicationPage>(
    `/applications${query ? `?${query}` : ""}`,
    { auth: true },
  );
}

export function getApplication(id: string): Promise<JobApplication> {
  return request<JobApplication>(`/applications/${id}`, { auth: true });
}

export function createApplication(
  payload: JobApplicationCreate,
): Promise<JobApplication> {
  return request<JobApplication>("/applications", {
    method: "POST",
    body: payload,
    auth: true,
  });
}

export function updateApplication(
  id: string,
  payload: JobApplicationUpdate,
): Promise<JobApplication> {
  return request<JobApplication>(`/applications/${id}`, {
    method: "PATCH",
    body: payload,
    auth: true,
  });
}

export function deleteApplication(id: string): Promise<void> {
  return request<void>(`/applications/${id}`, { method: "DELETE", auth: true });
}
