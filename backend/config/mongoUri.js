function withRetryWritesDisabled(uri) {
  const value = String(uri || "");
  const hashAt = value.indexOf("#");
  const fragment = hashAt >= 0 ? value.slice(hashAt) : "";
  const withoutFragment = hashAt >= 0 ? value.slice(0, hashAt) : value;
  const queryAt = withoutFragment.indexOf("?");
  const base = queryAt >= 0 ? withoutFragment.slice(0, queryAt) : withoutFragment;
  const params = new URLSearchParams(queryAt >= 0 ? withoutFragment.slice(queryAt + 1) : "");
  params.set("retryWrites", "false");
  return `${base}?${params.toString()}${fragment}`;
}

module.exports = { withRetryWritesDisabled };
