"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireUser } from "@/lib/app/auth";
import { updateDb } from "@/lib/app/store";

export async function markAllNotificationsRead() {
  const user = await requireUser();
  await updateDb((db) => {
    db.notifications
      .filter((n) => n.userId === user.id)
      .forEach((n) => {
        n.read = true;
      });
  });
  revalidatePath("/app/notifications");
}

export async function openNotification(formData: FormData) {
  const user = await requireUser();
  const id = String(formData.get("id") || "");
  let href = "/app/notifications";
  await updateDb((db) => {
    const n = db.notifications.find((x) => x.id === id && x.userId === user.id);
    if (!n) return;
    n.read = true;
    if (n.href) href = n.href;
  });
  revalidatePath("/app/notifications");
  redirect(href);
}

export async function saveNotificationPrefs(formData: FormData) {
  const user = await requireUser();
  const keys = [
    "homework",
    "classReminders",
    "testResults",
    "messages",
    "reschedule",
    "attendance",
    "doubts",
    "email",
    "whatsapp",
  ] as const;

  await updateDb((db) => {
    let prefs = db.prefs.find((p) => p.userId === user.id);
    if (!prefs) {
      prefs = {
        userId: user.id,
        homework: true,
        classReminders: true,
        testResults: true,
        messages: true,
        reschedule: true,
        attendance: true,
        doubts: true,
        email: true,
        whatsapp: true,
      };
      db.prefs.push(prefs);
    }
    for (const key of keys) {
      prefs[key] = formData.get(key) === "on";
    }
  });

  revalidatePath("/app/notifications");
  redirect("/app/notifications?saved=1");
}
