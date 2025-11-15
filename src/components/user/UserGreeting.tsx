type Props = {
  user?: {
    name?: string;
  } | null;
};

export default function UserGreeting({ user }: Props) {
  const displayName = user?.name ?? "Guest";
  return (
    <div className="w-full flex justify-center py-4">
      <h1 className="font-sf text-2xl font-bold">
        <span className="text-[#A7E3FF]">Welcome back </span>
        <span className="text-[#FF6B81]">{displayName}</span>
      </h1>
    </div>
  );
}
