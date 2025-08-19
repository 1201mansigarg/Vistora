import React from "react";
import { Link } from "react-router-dom";
import "./CategoryCard.css";

const formatCategory = (cat) =>
  cat
    .replace(/-/g, " ")
    .replace(/\b\w/g, (char) => char.toUpperCase());

const CategoryCard = ({ category }) => {
  return (
    <Link to={`/category/${category}`} className="category-card">
      <div className="category-content">
        <div className="category-icon">📦</div>
        <h3>{formatCategory(category)}</h3>
      </div>
    </Link>
  );
};

export default CategoryCard;
