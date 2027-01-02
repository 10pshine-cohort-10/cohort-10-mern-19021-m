const { expect } = require('chai');
const { signupSchema, loginSchema, updateProfileSchema, changePasswordSchema } = require('../../validators/authValidator');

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

    it('rejects a name containing only spaces', () => {
      const result = signupSchema.safeParse({ ...validInput, name: '   ' });
      expect(result.success).to.equal(false);
    });

    it('accepts a password with exactly 8 characters', () => {
      const result = signupSchema.safeParse({ ...validInput, password: '12345678' });
      expect(result.success).to.equal(true);
    });

    it('accepts a password with exactly 72 characters', () => {
      const result = signupSchema.safeParse({ ...validInput, password: 'a'.repeat(72) });
      expect(result.success).to.equal(true);
    });

    it('rejects a password with 73 characters', () => {
      const result = signupSchema.safeParse({ ...validInput, password: 'a'.repeat(73) });
      expect(result.success).to.equal(false);
    });

    it('accepts a password containing 18 emoji', () => {
      const result = signupSchema.safeParse({ ...validInput, password: '😀'.repeat(18) });
      expect(result.success).to.equal(true);
    });

    it('rejects a password containing 19 emoji', () => {
      const result = signupSchema.safeParse({ ...validInput, password: '😀'.repeat(19) });
      expect(result.success).to.equal(false);
      expect(result.error.issues[0].message).to.include('72 bytes');
    });

    it('rejects missing required fields', () => {
      const { email, password } = validInput;
      const result = signupSchema.safeParse({ email, password });
      expect(result.success).to.equal(false);
    });
  });

  describe('loginSchema', () => {
    const validInput = {
      email: 'maalik@example.com',
      password: 'password123',
    };

    it('accepts valid email and password', () => {
      const result = loginSchema.safeParse(validInput);
      expect(result.success).to.equal(true);
    });

    it('rejects an empty password', () => {
      const result = loginSchema.safeParse({ ...validInput, password: '' });
      expect(result.success).to.equal(false);
    });

    it('rejects an invalid email', () => {
      const result = loginSchema.safeParse({ ...validInput, email: 'not-an-email' });
      expect(result.success).to.equal(false);
    });

    it('trims and lowercases the email', () => {
      const result = loginSchema.safeParse({ ...validInput, email: '  MAALIK@Example.COM ' });
      expect(result.success).to.equal(true);
      expect(result.data.email).to.equal('maalik@example.com');
    });
  });

  describe('updateProfileSchema', () => {
    it('accepts a valid name', () => {
      const result = updateProfileSchema.safeParse({ name: 'Abdul Maalik' });
      expect(result.success).to.equal(true);
    });

    it('trims whitespace around the name', () => {
      const result = updateProfileSchema.safeParse({ name: '  Abdul  ' });
      expect(result.success).to.equal(true);
      expect(result.data.name).to.equal('Abdul');
    });

    it('rejects a name shorter than 2 characters', () => {
      const result = updateProfileSchema.safeParse({ name: 'A' });
      expect(result.success).to.equal(false);
    });

    it('rejects a name longer than 50 characters', () => {
      const result = updateProfileSchema.safeParse({ name: 'a'.repeat(51) });
      expect(result.success).to.equal(false);
    });

    it('rejects a name containing only spaces', () => {
      const result = updateProfileSchema.safeParse({ name: '   ' });
      expect(result.success).to.equal(false);
    });

    it('rejects a missing name', () => {
      const result = updateProfileSchema.safeParse({});
      expect(result.success).to.equal(false);
    });

    it('ignores extra fields such as email', () => {
      const result = updateProfileSchema.safeParse({ name: 'Abdul', email: 'x@y.com' });
      expect(result.success).to.equal(true);
      expect(result.data).to.deep.equal({ name: 'Abdul' });
    });
  });

  describe('changePasswordSchema', () => {
    const validInput = {
      currentPassword: 'oldPassword123',
      newPassword: 'newPassword123',
    };

    it('accepts valid input', () => {
      const result = changePasswordSchema.safeParse(validInput);
      expect(result.success).to.equal(true);
    });

    it('rejects an empty current password', () => {
      const result = changePasswordSchema.safeParse({ ...validInput, currentPassword: '' });
      expect(result.success).to.equal(false);
    });

    it('rejects a new password shorter than 8 characters', () => {
      const result = changePasswordSchema.safeParse({ ...validInput, newPassword: '1234567' });
      expect(result.success).to.equal(false);
    });

    it('accepts a new password with exactly 8 characters', () => {
      const result = changePasswordSchema.safeParse({ ...validInput, newPassword: '12345678' });
      expect(result.success).to.equal(true);
    });

    it('accepts a new password with exactly 72 characters', () => {
      const result = changePasswordSchema.safeParse({ ...validInput, newPassword: 'a'.repeat(72) });
      expect(result.success).to.equal(true);
    });

    it('rejects a new password with 73 characters', () => {
      const result = changePasswordSchema.safeParse({ ...validInput, newPassword: 'a'.repeat(73) });
      expect(result.success).to.equal(false);
    });

    it('rejects a new password containing 19 emoji', () => {
      const result = changePasswordSchema.safeParse({
        ...validInput,
        newPassword: '\u{1F600}'.repeat(19),
      });
      expect(result.success).to.equal(false);
      expect(result.error.issues[0].message).to.include('72 bytes');
    });

    it('rejects a missing current password', () => {
      const { newPassword } = validInput;
      const result = changePasswordSchema.safeParse({ newPassword });
      expect(result.success).to.equal(false);
    });

    it('rejects a missing new password', () => {
      const { currentPassword } = validInput;
      const result = changePasswordSchema.safeParse({ currentPassword });
      expect(result.success).to.equal(false);
    });
  });
});