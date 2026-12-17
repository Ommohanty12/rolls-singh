export function DietMarker({ diet }) {
  const isVeg = diet === "veg";
  return (
    <span
      className={`diet-marker ${isVeg ? "diet-marker--veg" : "diet-marker--nonveg"}`}
      aria-label={isVeg ? "Veg" : "Non-veg"}
      title={isVeg ? "Veg" : "Non-veg"}
    />
  );
}
// ok