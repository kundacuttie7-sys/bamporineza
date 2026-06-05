/**
 * ES Module | src/hooks/usePasswordStrength.jsx
 * Utility functions for password strength scoring and visual feedback.
 * Used in: UsersPage.jsx, ResetPassword.jsx
 *
 * Exports:
 * - checkStrength(pwd) — scores a password 0–4 and returns { score, label, color, textColor, strong }
 * - PasswordStrengthBar — React component rendering a 4-segment color bar with a strength label
 *
 * Scoring rules (each adds 1 point):
 *   length >= 8 | length >= 12 | has uppercase | has number | has symbol
 * "strong" = score >= 3
 */

export function checkStrength(pwd) {
  if (!pwd) return { score: 0, label: "", color: "", strong: false };
  let score = 0;
  if (pwd.length >= 8) score++;
  if (pwd.length >= 12) score++;
  if (/[A-Z]/.test(pwd)) score++;
  if (/[0-9]/.test(pwd)) score++;
  if (/[^A-Za-z0-9]/.test(pwd)) score++;

  const capped = Math.min(score, 4);
  const labels = ["Weak", "Weak", "Fair", "Strong", "Very Strong"];
  const colors = ["bg-red-500", "bg-red-500", "bg-yellow-400", "bg-blue-500", "bg-green-500"];
  const textColors = ["text-red-600", "text-red-600", "text-yellow-600", "text-blue-600", "text-green-600"];

  return {
    score: capped,
    label: labels[capped],
    color: colors[capped],
    textColor: textColors[capped],
    strong: capped >= 3,
  };
}

// 4-segment strength bar with label — renders nothing if password is empty
export function PasswordStrengthBar({ password }) {
  const s = checkStrength(password);
  if (!password) return null;

  return (
    <div className="mt-1.5 space-y-1">
      {/* Tailwind utility classes: flex gap-1 — horizontal segments */}
      <div className="flex gap-1">
        {[1, 2, 3, 4].map((i) => (
          <div
            key={i}
            className={`h-1.5 flex-1 rounded-full transition-all duration-300 ${
              i <= s.score ? s.color : "bg-line"
            }`}
          />
        ))}
      </div>
      <div className="flex justify-between items-center">
        <span className={`text-xs font-semibold ${s.textColor}`}>{s.label}</span>
        {!s.strong && (
          <span className="text-xs text-muted">
            Use 8+ chars, uppercase, numbers &amp; symbols
          </span>
        )}
      </div>
    </div>
  );
}
