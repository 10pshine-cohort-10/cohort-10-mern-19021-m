const { expect } = require('chai');
const { signupSchema, loginSchema } = require('../../validators/authValidator');

describe('authValidator', () => {
  describe('signupSchema', () => {
    const validInput = {
      name: 'Abdul Maalik',
      email: 'maalik@example.com',
      password: 'password123',
    };

    it('accepts valid input', () => {
      const result = signupSchema.safeParse(validInput);
      expect(result.success).to.equal(true);
    });

    it('trims and lowercases the email', () => {
      const result = signupSchema.safeParse({ ...validInput, email: '  MAALIK@Example.COM ' });
      expect(result.success).to.equal(true);
      expect(result.data.email).to.equal('maalik@example.com');
    });

    it('rejects a name shorter than 2 characters', () => {
      const result = signupSchema.safeParse({ ...validInput, name: 'A' });
      expect(result.success).to.equal(false);
    });

    it('rejects an invalid email', () => {
      const result = signupSchema.safeParse({ ...validInput, email: 'not-an-email' });
      expect(result.success).to.equal(false);
    });

    it('rejects a password shorter than 8 characters', () => {
      const result = signupSchema.safeParse({ ...validInput, password: '1234567' });
      expect(result.success).to.equal(false);
    });

    it('rejects a name longer than 50 characters', () => {
      const result = signupSchema.safeParse({ ...validInput, name: 'a'.repeat(51) });
      expect(result.success).to.equal(false);
    });
  });

  describe('loginSchema', () => {
  });
});