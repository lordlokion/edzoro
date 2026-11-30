import { myStudentIds } from "@/lib/app/access";
import type { DB, Resource, User } from "@/lib/app/types";

/** Grades a mentor is responsible for, based on their active roster. */
export function assignedGradesForTeacher(db: DB, teacherUserId: string): number[] {
  const ids = new Set(myStudentIds(db, teacherUserId));
  const grades = db.users
    .filter((u) => u.role === "student" && ids.has(u.id) && u.grade)
    .map((u) => u.grade as number);
  return Array.from(new Set(grades)).sort((a, b) => a - b);
}

/**
 * Resource visibility is class-based: students see their own grade plus
 * all-class resources, mentors see their roster's grades, and admins see all.
 */
export function resourceVisible(db: DB, user: User, resource: Resource): boolean {
  if (user.role === "admin") return true;
  if (resource.grade == null) return true;
  if (user.role === "student") return resource.grade === user.grade;
  return assignedGradesForTeacher(db, user.id).includes(resource.grade);
}
