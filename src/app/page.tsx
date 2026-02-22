"use client";

import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";

export default function Home() {
  const router = useRouter();

  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-8">
      <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-8">
        Parish Library Management System
      </h1>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-4xl w-full">
        <div className="p-6 bg-white dark:bg-gray-800 rounded-lg shadow-md">
          <h2 className="text-xl font-semibold mb-4">Welcome</h2>
          <p className="text-gray-600 dark:text-gray-400 mb-4">
            Manage your parish library with ease. Borrow and return books, track
            inventory, and stay updated with notifications.
          </p>
          
          <p className="text-gray-600 dark:text-gray-400 mb-4">
            This is the Phase 2 of the application. The API endpoints are now available for testing.
          </p>

          <Button onClick={() => router.push("/login")}>
            Get Started
          </Button>
        </div>

        <div className="p-6 bg-white dark:bg-gray-800 rounded-lg shadow-md">
          <h2 className="text-xl font-semibold mb-4">Quick Stats</h2>
          <div className="space-y-2">
            <p className="text-gray-600 dark:text-gray-400">
              <strong>Total Books:</strong> 1,234
            </p>
            <p className="text-gray-600 dark:text-gray-400">
              <strong>Available Books:</strong> 987
            </p>
            <p className="text-gray-600 dark:text-gray-400">
              <strong>Active Borrows:</strong> 247
            </p>
            <p className="text-gray-600 dark:text-gray-400">
              <strong>Overdue Books:</strong> 12
            </p>
            <p className="text-gray-600 dark:text-gray-400">
              <strong>Total Users:</strong> 567
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}
