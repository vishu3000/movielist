import MovieRow from "./MovieRow";

// Rows alternate card shapes so the home page has rhythm:
// "Top Rated" rows show rank numerals, other film rows use wide stills,
// series rows use posters.
function variantFor(row) {
  if (/top rated/i.test(row.title)) return "ranked";
  return row.type === "tv" ? "poster" : "backdrop";
}

export default function MovieGrid({ rows }) {
  return (
    <div className="pt-8 pb-16">
      {rows.map((row, index) => (
        <MovieRow
          key={index}
          title={row.title}
          url={row.url}
          type={row.type}
          variant={variantFor(row)}
        />
      ))}
    </div>
  );
}
