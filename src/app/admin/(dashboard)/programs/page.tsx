import type { Metadata } from "next";
import { ProgramsManager } from "@/components/admin/ProgramsManager";

export const metadata: Metadata = {
  title: "البرامج والعروض",
};

export default function AdminProgramsPage() {
  return <ProgramsManager />;
}
