"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import api from "@/lib/api";
import { Button } from "@/components/ui/button";
import  { getCurrentUser } from "@/lib/auth";

export default function Navbar() {
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    async function fetchUser() {
      try {
        const res = await getCurrentUser();
        setUser(res.data);
      } catch (err) {
        setUser(null);
      }
    }

    fetchUser();
  }, []);

  return (
    <nav className="bg-white shadow-md p-4 flex justify-between items-center">
      {/* Brand */}
      <Link href="/" className="text-2xl font-bold text-blue-600">
        Votely
      </Link>

      {/* Links / Buttons */}
      <div className="flex items-center gap-4">
        {user ? (
          <>
            <span className="text-gray-700">Hello, {user.name || user.email || "User"}</span>
            <Button
              variant="outline"
              onClick={async () => {
                await api.auth.logout();
                setUser(null);
                window.location.href = "/";
              }}
            >
              Logout
            </Button>
          </>
        ) : (
          <>
            <Link href="/auth/login">
              <Button variant="outline">Login</Button>
            </Link>
            <Link href="/auth/register">
              <Button>Register</Button>
            </Link>
          </>
        )}
      </div>
    </nav>
  );
}
