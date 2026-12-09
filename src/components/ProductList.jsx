import ProductCard from './ProductCard.jsx';

// List of product cards. eagerCount — how many first images load without lazy loading.
// --i is the card's position: cards appear one after another (cardIn in app.css).
export default function ProductList({ items, eagerCount = 0, label }) {
  return (
    <ul className="products-grid" aria-label={label}>
      {items.map((item, index) => (
        <li className="products-grid__item" key={item.id} style={{ '--i': index }}>
          <ProductCard item={item} eager={index < eagerCount} />
        </li>
      ))}
    </ul>
  );
}
