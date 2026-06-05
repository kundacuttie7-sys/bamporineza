// Hook ifasha isuzuma imbaraga z'ijambo banga no kuereka umukoresha
// Ikoreshwa mu UsersPage, ForgotPassword, ResetPassword

// Porogaramu isuzuma imbaraga z'ijambo banga
// Subiza: { score 0-4, label, color, strong }
export function checkStrength(pwd) {
  if (!pwd) return { score: 0, label: "", color: "", strong: false };
  let score = 0;
  if (pwd.length >= 8) score++;                    // Inyuguti 8+
  if (pwd.length >= 12) score++;                   // Inyuguti 12+ (bonus)
  if (/[A-Z]/.test(pwd)) score++;                 // Inzandiko nkuru
  if (/[0-9]/.test(pwd)) score++;                 // Imibare
  if (/[^A-Za-z0-9]/.test(pwd)) score++;          // Ibimenyetso bidasanzwe (!@#...)

  const capped = Math.min(score, 4);
  const labels = ["Weak", "Weak", "Fair", "Strong", "Very Strong"];
  const colors = [
    "bg-red-500",
    "bg-red-500",
    "bg-yellow-400",
    "bg-blue-500",
    "bg-green-500",
  ];
  const textColors = [
    "text-red-600",
    "text-red-600",
    "text-yellow-600",
    "text-blue-600",
    "text-green-600",
  ];
  return {
    score: capped,
    label: labels[capped],
    color: colors[capped],
    textColor: textColors[capped],
    strong: capped >= 3,
  };
}

// Porogaramu yerekana inzira y'imbaraga z'ijambo banga (4 segments)
export function PasswordStrengthBar({ password }) {
  const s = checkStrength(password);
  if (!password) return null;

  return (
    <div className="mt-1.5 space-y-1">
      {/* Inzira y'imbaraga: segments 4 */}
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
      {/* Inyandiko yerekana imbaraga n'inama */}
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
