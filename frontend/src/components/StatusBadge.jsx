import React from "react";
export default function StatusBadge({ status }) {
  return <span className={`status status-${status}`}>{(status || "unknown").replaceAll("_", " ")}</span>;
}
