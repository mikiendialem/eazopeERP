// Role names are stored as snake_case identifiers ("procurement_officer")
// since they're also used as permission-check keys on the backend — this
// formats them for display without needing a separate label field in the DB.
export function formatRoleName(name: string): string {
  return name
    .split("_")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}
