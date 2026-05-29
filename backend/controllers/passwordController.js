import { validatePassword } from '../utils/passwordValidation.js';

// POST /api/validate-password
// Receives password and returns whether it passes the policy.
// IMPORTANT: never returns the actual password.
export const validatePasswordController = (req, res) => {
  try {
    const { password } = req.body;

    const result = validatePassword(password);

    if (!result.valid) {
      return res.status(400).json({ valid: false, errors: result.errors, score: result.score });
    }

    return res.status(200).json({ valid: true, score: result.score });
  } catch (err) {
    return res.status(500).json({ valid: false, errors: ['Password validation failed.'] });
  }
};

