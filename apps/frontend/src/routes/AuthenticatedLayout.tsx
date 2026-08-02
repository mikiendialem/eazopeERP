import { Outlet } from "react-router-dom";
import Sidebar from "../components/Sidebar";

export default function AuthenticatedLayout() {
  return (
    <div className="flex min-h-screen bg-background text-slate-100">
      <Sidebar />
      <main className="flex-1 overflow-y-auto">
        <div className="mx-auto w-full max-w-7xl px-6 py-8 lg:px-8">
          <Outlet />
        </div>
      </main>
    </div>
  );
}