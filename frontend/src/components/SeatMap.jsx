// Plan du bus : 2 sièges, l'allée, puis 2 sièges
export default function SeatMap({ capacity, taken, selected, onToggle }) {
  return (
    <div className="inline-block rounded-t-[2.5rem] rounded-b-xl border-2 border-slate-300 bg-white p-4">
      <p className="mb-3 border-b border-dashed border-slate-300 pb-2 text-center text-xs text-slate-500">Avant du bus (chauffeur)</p>
      <div className="grid grid-cols-[repeat(2,2.5rem)_1.5rem_repeat(2,2.5rem)] gap-2">
        {Array.from({ length: capacity }, (_, i) => i + 1).map((seat) => {
          const busy = taken.includes(seat);
          const chosen = selected.includes(seat);
          const column = [1, 2, 4, 5][(seat - 1) % 4];
          return (
            <button
              key={seat}
              type="button"
              disabled={busy}
              aria-pressed={chosen}
              aria-label={`Siège ${seat}${busy ? ' occupé' : ''}`}
              onClick={() => onToggle(seat)}
              style={{ gridColumnStart: column }}
              className={`h-10 rounded-t-lg rounded-b text-sm font-semibold ${busy
                ? 'cursor-not-allowed bg-slate-300 text-slate-500 line-through'
                : chosen ? 'cursor-pointer bg-accent text-slate-900' : 'cursor-pointer border border-brand text-brand hover:bg-brand/10'}`}
            >
              {seat}
            </button>
          );
        })}
      </div>
      <p className="mt-3 flex gap-4 text-xs text-slate-600">
        <span><i className="mr-1 inline-block size-3 rounded-sm border border-brand" />Libre</span>
        <span><i className="mr-1 inline-block size-3 rounded-sm bg-accent" />Choisi</span>
        <span><i className="mr-1 inline-block size-3 rounded-sm bg-slate-300" />Occupé</span>
      </p>
    </div>
  );
}
