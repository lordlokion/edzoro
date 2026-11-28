import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/app/auth";

export default async function AppIndex() {
  const user = await getSessionUser();
  redirect(user ? (user.role === "teacher" ? "/app/teacher-console" : "/app/dashboard") : "/app/login");
}
