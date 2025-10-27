import Link from "next/link";

export default function PollCard({ poll }: { poll: any }) {
  return (
    <div className="border rounded-lg p-4 shadow hover:shadow-lg transition">
      <h2 className="text-xl font-semibold">{poll.title}</h2>
      <p className="text-gray-600">{poll.description}</p>
      <Link href={`/polls/${poll.id}`} className="text-blue-500 mt-2 inline-block">
        View Poll
      </Link>
    </div>
  );
}
