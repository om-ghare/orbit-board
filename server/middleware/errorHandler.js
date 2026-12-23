// catches anything thrown or passed to next() and sends back a clean JSON error
function errorHandler(err, req, res, next) {
  console.error(err.message);

  if (err.name === "ValidationError") {
    const messages = Object.values(err.errors).map((e) => e.message);
    return res.status(400).json({ error: messages.join(", ") });
  }

  if (err.name === "CastError") {
    return res.status(400).json({ error: "Invalid ID format" });
  }

  res.status(err.statusCode || 500).json({
    error: err.message || "Something went wrong on the server",
  });
}

module.exports = errorHandler;
