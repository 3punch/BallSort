export function cleanProfile(value) {
  const p = value && typeof value === "object" ? value : {};
  return {
    name: typeof p.name === "string" ? p.name.slice(0, 32) : "Cat person",
    bio: typeof p.bio === "string" ? p.bio.slice(0, 120) : "",
    avatar:
      Number.isInteger(p.avatar) && p.avatar >= 0 && p.avatar < 8
        ? p.avatar
        : 5,
  };
}
