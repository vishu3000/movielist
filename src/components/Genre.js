const Genre = ({ genres }) => {
  if (!genres || genres.length === 0) {
    return null;
  }

  return (
    <ul className="flex flex-wrap gap-2" aria-label="Genres">
      {genres.map((genre, index) => (
        <li
          key={index}
          className="rounded-lg border border-white/15 bg-white/[0.04] px-3 py-1.5 text-[13px] font-medium text-zinc-200 backdrop-blur-sm"
        >
          {genre}
        </li>
      ))}
    </ul>
  );
};

export default Genre;
