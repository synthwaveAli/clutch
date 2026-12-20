import SearchBox from "@/components/SearchBox";

export default function SearchPage() {
  return (
    <div className="space-y-4">
      <h1 className="font-display text-4xl uppercase leading-none tracking-tighter sm:text-5xl">Search</h1>
      <SearchBox inline autoFocus />
    </div>
  );
}
