import { IMAGE_CONFIG, getTMDBImageUrl } from "../../config/imageConfig";
import Shelf from "./ui/Shelf";
import PosterCard from "./ui/PosterCard";

const MoreLikeThis = ({ movies }) => {
  if (!movies || movies.length === 0) return null;

  return (
    <Shelf title="More Like This" id="more-like-this-heading">
      {movies.map((similarMovie, i) => {
        const posterUrl = getTMDBImageUrl(
          similarMovie.poster?.replace("https://image.tmdb.org/t/p/w300", "") || "",
          IMAGE_CONFIG.SIZES.POSTER.SMALL
        );
        return (
          <div key={similarMovie.id} className="w-36 flex-shrink-0 snap-start md:w-44">
            <PosterCard
              href={`/moviedetails/${similarMovie.id}`}
              title={similarMovie.title}
              image={posterUrl}
              rating={similarMovie.vote_average || null}
              sizes="176px"
              index={i}
            />
          </div>
        );
      })}
    </Shelf>
  );
};

export default MoreLikeThis;
