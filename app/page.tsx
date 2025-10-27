"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import api from "@/lib/api";
import { Poll } from "@/types";
import PollList from "@/components/PollList";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Loader2 } from "lucide-react";

export default function HomePage() {
  const [polls, setPolls] = useState<Poll[]>([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const PAGE_SIZE = 10;

  useEffect(() => {
    fetchPolls(1, true);
  }, []);

  async function fetchPolls(pageNum: number, reset = false) {
    setLoading(true);
    try {
      const res = await api.polls.getAll();
      const data = res.data || [];
      setPolls(reset ? data : [...polls, ...data]);
      setHasMore(data.length === PAGE_SIZE);
      setPage(pageNum);
    } catch (err) {
      console.error("Error fetching polls:", err);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Header */}
      <header className="text-center mb-8 space-y-2">
        <h1 className="text-4xl font-bold text-primary">QuickPoll</h1>
        <p className="text-lg text-gray-600">
          Create polls, vote, and engage instantly with your community 🚀
        </p>
      </header>

      {/* Action buttons */}
      <div className="flex justify-center gap-4 mb-8">
        <Button onClick={() => router.push("/polls/new")}>
          ➕ Create New Poll
        </Button>
        <Button variant="secondary" onClick={() => router.push("/polls/mine")}>
          👤 My Polls
        </Button>
      </div>

      {/* Poll list */}
      <main>
        {polls.length === 0 && !loading ? (
          <Card className="p-6 text-center">
            <CardContent>
              <p className="text-gray-600 mb-2">No polls yet 😕</p>
              <Button onClick={() => router.push("/polls/new")}>
                Create your first poll
              </Button>
            </CardContent>
          </Card>
        ) : (
          <>
            <PollList polls={polls} />
            {hasMore && (
              <div className="flex justify-center mt-6">
                <Button
                  onClick={() => fetchPolls(page + 1)}
                  disabled={loading}
                  variant="outline"
                >
                  {loading ? (
                    <>
                      <Loader2 className="animate-spin mr-2" size={18} />
                      Loading...
                    </>
                  ) : (
                    "View More Polls"
                  )}
                </Button>
              </div>
            )}
          </>
        )}
      </main>

      {/* About / extra section */}
      <footer className="mt-16 text-center text-gray-500 text-sm">
        <p>QuickPoll helps teams, friends, and communities make decisions faster 💡</p>
        <p className="mt-1">
          Built with ❤️ using <span className="font-semibold">Next.js + FastAPI</span>
        </p>
      </footer>
    </div>
  );
}
