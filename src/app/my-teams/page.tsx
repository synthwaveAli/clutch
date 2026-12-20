import MyPlayers from "@/components/MyPlayers";
import MyTeamsView from "@/components/MyTeamsView";

export default function MyTeamsPage() {
  return (
    <div className="space-y-10">
      <section className="space-y-4">
        <h1 className="font-display text-5xl uppercase leading-none tracking-tighter">My teams</h1>
        <MyTeamsView />
      </section>
      <MyPlayers />
    </div>
  );
}
