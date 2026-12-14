import PropTypes from 'prop-types';

const RULES = [
  { label: '8+ characters', test: (pw) => pw.length >= 8 },
  { label: 'Uppercase', test: (pw) => /[A-Z]/.test(pw) },
  { label: 'Lowercase', test: (pw) => /[a-z]/.test(pw) },
  { label: 'Number', test: (pw) => /[0-9]/.test(pw) },
  { label: 'Symbol', test: (pw) => /[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?]/.test(pw) },
];

const PasswordStrengthMeter = ({ password }) => {
  if (!password) return null;

  const passedCount = RULES.filter((rule) => rule.test(password)).length;
  const strengthLabel =
    passedCount <= 2 ? 'Weak' : passedCount <= 4 ? 'Fair' : 'Strong';
  const strengthClass =
    passedCount <= 2 ? 'weak' : passedCount <= 4 ? 'fair' : 'strong';

  return (
    <div className="pw-meter" aria-live="polite">
      <div className="pw-meter-bar">
        <div
          className={`pw-meter-fill ${strengthClass}`}
          style={{ width: `${(passedCount / RULES.length) * 100}%` }}
        />
      </div>
      <div className="pw-meter-meta">
        <span>Password strength: <strong>{strengthLabel}</strong></span>
        <span>{passedCount}/5 rules</span>
      </div>
      <div className="pw-rules-list">
        {RULES.map((rule) => {
          const ok = rule.test(password);
          return (
            <span key={rule.label} className={`pw-rule-chip ${ok ? 'ok' : ''}`}>
              {ok ? '✓' : '○'} {rule.label}
            </span>
          );
        })}
      </div>
    </div>
  );
};

PasswordStrengthMeter.propTypes = {
  password: PropTypes.string,
};

export default PasswordStrengthMeter;
