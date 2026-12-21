"use client";

import { useRouter } from "next/navigation";
import { RotateCcw, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input, Select } from "@/components/ui/form-fields";
import { USER_ROLE_OPTIONS, USER_STATUS_OPTIONS } from "@/lib/constants";

export function AdminUserFilters({
  role,
  status,
  search,
}: {
  role?: string;
  status?: string;
  search?: string;
}) {
  const router = useRouter();

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const params = new URLSearchParams();

    const nextRole = String(formData.get("role") ?? "").trim();
    const nextStatus = String(formData.get("status") ?? "").trim();
    const nextSearch = String(formData.get("search") ?? "").trim();

    if (nextRole) params.set("role", nextRole);
    if (nextStatus) params.set("status", nextStatus);
    if (nextSearch) params.set("search", nextSearch);

    const query = params.toString();
    router.push(query ? `/admin/users?${query}` : "/admin/users");
  };

  const hasFilters = Boolean(role || status || search);

  return (
    <form
      onSubmit={handleSubmit}
      className="grid gap-3 rounded-2xl border border-border bg-surface p-4 sm:grid-cols-12"
    >
      <div className="sm:col-span-3">
        <label htmlFor="admin-filter-role" className="sr-only">
          Filter by role
        </label>
        <Select id="admin-filter-role" name="role" defaultValue={role ?? ""}>
          <option value="">All roles</option>
          {USER_ROLE_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </Select>
      </div>

      <div className="sm:col-span-3">
        <label htmlFor="admin-filter-status" className="sr-only">
          Filter by account status
        </label>
        <Select id="admin-filter-status" name="status" defaultValue={status ?? ""}>
          <option value="">All statuses</option>
          {USER_STATUS_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </Select>
      </div>

      <div className="sm:col-span-4">
        <label htmlFor="admin-filter-search" className="sr-only">
          Search users by name or email
        </label>
        <Input
          id="admin-filter-search"
          name="search"
          type="search"
          defaultValue={search ?? ""}
          placeholder="Search by name or email..."
        />
      </div>

      <div className="flex items-center gap-2 sm:col-span-2">
        <Button type="submit" className="flex-1">
          <Search className="h-4 w-4" aria-hidden="true" />
          Filter
        </Button>
        {hasFilters && (
          <Button
            type="button"
            variant="outline"
            aria-label="Reset user filters"
            onClick={() => router.push("/admin/users")}
            className="px-3"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
          </Button>
        )}
      </div>
    </form>
  );
}
