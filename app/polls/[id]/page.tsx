"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import api from "@/lib/api";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Poll, Option } from "@/types";

export default function PollDetailPage() {
  const { id } = useParams() as { id: string };
  const [poll, setPoll] = useState<Poll | null>(null);
  const [pollDetails, setPollDetails] = useState<any>(null);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchPoll();
    fetchPollDetails();
  }, [id]);

  useEffect(() => {
    if (pollDetails?.user_voted) {
      fetchPollData();
      const evtSource = new EventSource(`http://localhost:8000/api/votes/sub/poll/${id}`);

      evtSource.onmessage = (event) => {
        const liveData = JSON.parse(event.data);
        console.log("SSE update:", liveData);

        setPoll((prevPoll) => {
          if (!prevPoll) return prevPoll;

          const updatedOptions = prevPoll.options?.map((opt) => {
            const updated = liveData.options.find(
              (o: any) => o.option_id === opt.id
            );
            return updated
              ? { ...opt, votes_count: updated.count }
              : { ...opt };
          });

          return { ...prevPoll, options: updatedOptions, likes_count: liveData.likes_count };
        });
      };

      evtSource.onerror = (err) => {
        console.error("SSE error:", err);
        evtSource.close();
      };

      return () => evtSource.close();
    }
  }, [id, pollDetails, pollDetails?.user_voted]);

  async function fetchPoll() {
    try {
      const res = await api.polls.getById(id);
      setPoll(res.data);
    } catch (err) {
      console.error(err);
      alert("Failed to load poll.");
    }
  }

  async function fetchPollDetails() {
    try {
      const res = await api.polls.getDetailsById(id);
      setPollDetails(res.data);
    } catch (err) {
      console.error(err);
      alert("Failed to load poll details.");
    }
  }

  async function fetchPollData() {
    try {
      const res = await api.votes.getPollData(id);

      const liveData = res.data

      setPoll((prevPoll) => {
          if (!prevPoll) return prevPoll;

          const updatedOptions = prevPoll.options?.map((opt) => {
            const updated = liveData.options.find(
              (o: any) => o.option_id === opt.id
            );
            return updated
              ? { ...opt, votes_count: updated.count }
              : { ...opt };
          });

          return { ...prevPoll, options: updatedOptions, likes_count: liveData.likes_count };
        });
    } catch (err) {
      console.error(err);
      alert("Failed to load poll data.");
    }
  }

  async function handleVote() {
    if (!selectedOption) {
      alert("Select an option first.");
      return;
    }

    setLoading(true);
    try {
      await api.votes.add(poll!.id, selectedOption);
      alert("Voted successfully!");
      await fetchPollDetails();
      await fetchPollData();
    } catch (err) {
      console.error(err);
      alert("Failed to vote.");
    } finally {
      setLoading(false);
    }
  }

  async function handleLike() {
    try {
      await api.likes.add(poll!.id);
      fetchPollDetails();
    } catch (err) {
      console.error(err);
      alert("Failed to like.");
    }
  }

  if (!poll) return <div>Loading...</div>;

  const totalVotes =
    poll.options?.reduce((sum, o) => sum + (o.votes_count || 0), 0) || 0;

  return (
    <div className="max-w-xl mx-auto p-4">
      <Card>
        <CardHeader>
          <CardTitle>{poll.title}</CardTitle>
          {poll.description && (
            <CardDescription>{poll.description}</CardDescription>
          )}
        </CardHeader>
        <CardContent>
          <RadioGroup
  value={pollDetails?.user_vote || selectedOption || ""}
  onValueChange={(val) => setSelectedOption(val)}
  className="flex flex-col space-y-3"
>
  {poll.options?.map((opt: Option) => {
    const percentage = totalVotes
      ? Math.round(((opt.votes_count || 0) / totalVotes) * 100)
      : 0;

    return (
      <div key={opt.id} className="flex flex-col space-y-1 w-full">
        <div className="flex items-center justify-between w-full">
          <div className="flex items-center space-x-2">
            <RadioGroupItem
              value={opt.id}
              disabled={pollDetails?.user_voted}
            />
            <span className="truncate">{opt.text}</span>
          </div>

          {pollDetails?.user_voted && (
            <span className="text-sm whitespace-nowrap ml-2">
              {opt.votes_count} votes ({percentage}%)
            </span>
          )}
        </div>

        {/* Progress bar wrapper */}
        {pollDetails?.user_voted && (
          <div className="w-full h-2 bg-gray-200 rounded overflow-hidden">
            <div
              className="h-2 bg-blue-500 transition-all duration-300"
              style={{ width: `${percentage}%` }}
            ></div>
          </div>
        )}
      </div>
    );
  })}
</RadioGroup>


          <div className="flex gap-2 mt-4">
            <Button
              onClick={handleVote}
              disabled={pollDetails?.user_voted || loading}
            >
              {pollDetails?.user_voted ? "Voted" : "Vote"}
            </Button>
            <Button variant={pollDetails?.user_liked ? "default" : "secondary"}
            disabled={pollDetails?.user_liked}
             onClick={pollDetails?.user_liked ? undefined : handleLike}>
              {pollDetails?.user_liked ? (
                <>
                  ❤️ Liked ({poll?.likes_count || 0})
                </>
              ):(
                <>
                👍 Like ({poll?.likes_count || 0})
                </>
              )}
              
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
