import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { validatePassword as validatePasswordWithRules } from '../utils/passwordValidation.js';



const JWT_SECRET = process.env.JWT_SECRET || 'super-secret-key-smartpark';

export const login = async (req, res) => {
  try {
    const { username, password } = req.body;
    const user = await User.findOne({ username });

    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }

    const token = jwt.sign({ id: user._id, username: user.username }, JWT_SECRET, { expiresIn: '24h' });
    res.json({ success: true, token, user: { id: user._id, username: user.username } });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('-password');
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });
    res.json({ success: true, user });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Password policy is implemented in backend/utils/passwordValidation.js
// This controller uses that shared logic and never returns the actual password.


export const register = async (req, res) => {
  try {
    const { username, password, recoveryWord } = req.body;

    const validation = validatePasswordWithRules(password);

    if (!validation.valid) {
      // Friendly errors, never include the password itself.
      return res.status(400).json({ success: false, message: validation.errors.join(' ') });
    }


    const existingUser = await User.findOne({ username });
    if (existingUser) {
      return res.status(400).json({ success: false, message: 'Username already exists' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const normalizedRecoveryWord = recoveryWord.trim().toLowerCase();

    const user = new User({
      username,
      password: hashedPassword,
      recoveryWord: normalizedRecoveryWord,
      isAdmin: false,
    });

    await user.save();

    res.json({ success: true, message: 'Registration successful! You can now login.' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const validatePassword = (req, res) => {

  try {
    const { password } = req.body;
    const result = validatePasswordWithRules(password);



    if (!result.valid) {
      return res.status(400).json({ valid: false, errors: result.errors, score: result.score });
    }

    return res.status(200).json({ valid: true, score: result.score });
  } catch {
    return res.status(500).json({ valid: false, errors: ['Password validation failed.'] });
  }
};

export const resetPassword = async (req, res) => {



  try {
    const { username, recoveryWord, newPassword } = req.body;

    const validation = validatePasswordWithRules(newPassword);

    if (!validation.valid) {
      return res.status(400).json({ success: false, message: validation.errors.join(' ') });
    }


    const user = await User.findOne({ username });
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    const normalizedInputRecoveryWord = recoveryWord.trim().toLowerCase();
    if (user.recoveryWord !== normalizedInputRecoveryWord) {
      return res.status(401).json({ success: false, message: 'Invalid recovery word' });
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);
    user.password = hashedPassword;
    await user.save();

    res.json({ success: true, message: 'Password reset successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

