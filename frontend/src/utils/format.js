export const formatPrice = (value) => {
  if (value === undefined || value === null) return "";
  return `₹${Number(value).toLocaleString("en-IN")}`;
};

export const truncate = (str, len = 60) => {
  if (!str) return "";
  return str.length > len ? str.slice(0, len) + "…" : str;
};
