import ProductCard from './ProductCard.jsx';

// List of product cards. eagerCount — how many first images load without lazy loading.
export default function ProductList({ items, eagerCount = 0, label }) {
  return (
    <ul className="products-grid" aria-label={label}>
      {items.map((item, index) => (
        <li className="products-grid__item" key={item.id}>
          <ProductCard item={item} eager={index < eagerCount} />
        </li>
      ))}
    </ul>
  );
}
