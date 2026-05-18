import { queryOptions, useQuery } from "@tanstack/react-query";
import { z } from "zod";
import { requestJson } from "@/lib/http.utils";
import { UserSchema, type User } from "./users.types";

const UsersResponseSchema = z.array(UserSchema);

export const usersKeys = {
  all: ["users"] as const,
  list: () => [...usersKeys.all, "list"] as const,
};

export const usersEndpoints = {
  list: "/api/users",
};

async function fetchUsers(signal?: AbortSignal): Promise<User[]> {
  const data = await requestJson(usersEndpoints.list, { signal });
  return UsersResponseSchema.parse(data);
}

export function usersQueryOptions() {
  return queryOptions({
    queryKey: usersKeys.list(),
    queryFn: ({ signal }) => fetchUsers(signal),
    staleTime: 5 * 60 * 1000,
  });
}

export function useUsers() {
  return useQuery(usersQueryOptions());
}
