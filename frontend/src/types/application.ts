export type ApplicationStatus = "applied" | "interview" | "offer" | "rejected";

export interface JobApplication {
  id: string;
  user_id: string;
  company: string;
  job_title: string;
  location: string | null;
  salary_min: number | null;
  salary_max: number | null;
  status: ApplicationStatus;
  deadline: string | null;     // date -> "YYYY-MM-DD"
  job_link: string | null;
  notes: string | null;
  applied_at: string;          // date, always present
  created_at: string;          // datetime
  updated_at: string;          // datetime
}

export interface JobApplicationPage {
  items: JobApplication[];
  total: number;
  page: number;
  size: number;
}

export type ApplicationSortField =
  | "created_at"
  | "applied_at"
  | "deadline"
  | "company"
  | "job_title"
  | "salary_min"
  | "salary_max";

export type SortOrder = "asc" | "desc";

export interface ListApplicationsParams {
  search?: string;
  status?: ApplicationStatus;
  sort_by?: ApplicationSortField;
  order?: SortOrder;
  page?: number;
  size?: number;
}

export interface JobApplicationCreate {
  company: string;
  job_title: string;
  location?: string;
  salary_min?: number;
  salary_max?: number;
  status: ApplicationStatus;
  deadline?: string;     // date -> "YYYY-MM-DD"
  job_link?: string;
  notes?: string;
  applied_at?: string;   // date, default to today if not provided
}

export interface JobApplicationUpdate {
  company?: string;
  job_title?: string;
  location?: string | null;
  salary_min?: number | null;
  salary_max?: number | null;
  status?: ApplicationStatus;
  deadline?: string | null;
  job_link?: string | null;
  notes?: string | null;
  applied_at?: string;
}