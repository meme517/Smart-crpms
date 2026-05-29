import mongoose from 'mongoose';

const userSchema = new mongoose.Schema({
  username: { type: String, required: true, unique: true },
  password: {
    type: String,
    required: true,
    validate: {
      validator: function (v) {
        // v is either plaintext (controllers should validate before hashing) or hashed.
        // Skip validation if it looks like a bcrypt hash.
        if (typeof v !== 'string') return false;
        if (v.startsWith('$2a$') || v.startsWith('$2b$') || v.startsWith('$2y$')) return true;
        // Validate plaintext-shaped values only.
        if (v.length > 200) return true;

        // Inline the same rules (sync validator).
        const hasLower = /[a-z]/.test(v);
        const hasUpper = /[A-Z]/.test(v);
        const hasNumber = /[0-9]/.test(v);
        const hasSpecial = /[^a-zA-Z0-9]/.test(v);
        const lengthOk = v.length >= 8;

        const commonWeak = new Set([
          'password',
          '12345678',
          '123456789',
          'qwerty',
          'admin',
          'smartpark',
          'welcome',
          'letmein',
        ]);
        const normalized = v.trim().toLowerCase();
        const isCommonWeak = commonWeak.has(normalized);

        return lengthOk && hasLower && hasUpper && hasNumber && hasSpecial && !isCommonWeak;


      },
      message: 'Password does not meet requirements',
    },
  },

  recoveryWord: { type: String, required: true },
  isAdmin: { type: Boolean, default: false }
}, { timestamps: true });

export default mongoose.model('User', userSchema);
