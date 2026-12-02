import { formatRating } from '../utils/price.js';

export default function Rating({ value }) {
  return (
    <span className="rating" role="img" aria-label={`Оценка ${formatRating(value)} из 5`}>
      <span className="ico ico-star" aria-hidden="true" />
      {formatRating(value)}
    </span>
  );
}
