const { expect } = require('chai');
const sinon = require('sinon');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../../models/User');
const Note = require('../../models/Note');
const AppError = require('../../utils/AppError');
const authService = require('../../services/authService');

describe('authService', () => {
  afterEach(() => {
    sinon.restore();
  });

  describe('signup', () => {
    const input = { name: 'Abdul Maalik', email: 'maalik@example.com', password: 'password123' };

    it('creates a user with a hashed password and returns a token and public user', async () => {
      sinon.stub(User, 'findOne').resolves(null);
      const createStub = sinon.stub(User, 'create').resolves({
        _id: 'user123',
        name: input.name,
        email: input.email,
        password: 'stored-hash',
      });

      const result = await authService.signup(input);

      const savedData = createStub.firstCall.args[0];
      expect(savedData.password).to.not.equal(input.password);
      expect(bcrypt.compareSync(input.password, savedData.password)).to.equal(true);
      expect(result.user).to.deep.equal({ id: 'user123', name: input.name, email: input.email });
      expect(result.user).to.not.have.property('password');
      expect(jwt.verify(result.token, process.env.JWT_SECRET).id).to.equal('user123');
    });

    it('throws a 409 AppError when the email is already registered', async () => {
      sinon.stub(User, 'findOne').resolves({ _id: 'existing' });
      const createStub = sinon.stub(User, 'create');

      let error;
      try {
        await authService.signup(input);
      } catch (err) {
        error = err;
      }

      expect(error).to.be.instanceOf(AppError);
      expect(error.status).to.equal(409);
      expect(error.message).to.equal('Email is already registered');
      expect(createStub.called).to.equal(false);
    });

    it('returns a token with a default expiry of one day', async () => {
      sinon.stub(User, 'findOne').resolves(null);
      sinon.stub(User, 'create').resolves({
        _id: 'user123',
        name: input.name,
        email: input.email,
        password: 'stored-hash',
      });

      const result = await authService.signup(input);
      const decoded = jwt.verify(result.token, process.env.JWT_SECRET);

      expect(decoded.exp - decoded.iat).to.equal(86400);
    });
  });

  describe('login', () => {
    const input = { email: 'maalik@example.com', password: 'password123' };

    const storedUser = {
      _id: 'user123',
      name: 'Abdul Maalik',
      email: 'maalik@example.com',
      password: bcrypt.hashSync('password123', 4),
    };

    it('returns a token and public user when credentials are valid', async () => {
      sinon.stub(User, 'findOne').resolves(storedUser);

      const result = await authService.login(input);

      expect(result.user).to.deep.equal({
        id: 'user123',
        name: storedUser.name,
        email: storedUser.email,
      });
      expect(result.user).to.not.have.property('password');
      expect(jwt.verify(result.token, process.env.JWT_SECRET).id).to.equal('user123');
    });

    it('throws a 401 AppError when the password is incorrect', async () => {
      sinon.stub(User, 'findOne').resolves(storedUser);

      let error;
      try {
        await authService.login({ ...input, password: 'wrong-password' });
      } catch (err) {
        error = err;
      }

      expect(error).to.be.instanceOf(AppError);
      expect(error.status).to.equal(401);
      expect(error.message).to.equal('Invalid email or password');
    });

    it('throws a 401 AppError and compares against dummy hash when the email does not exist', async () => {
      sinon.stub(User, 'findOne').resolves(null);
      const compareSpy = sinon.spy(bcrypt, 'compare');

      let error;
      try {
        await authService.login(input);
      } catch (err) {
        error = err;
      }

      expect(error).to.be.instanceOf(AppError);
      expect(error.status).to.equal(401);
      expect(error.message).to.equal('Invalid email or password');
      expect(compareSpy.calledOnce).to.equal(true);
      expect(compareSpy.firstCall.args[1]).to.be.a('string');
    });
  });

  describe('getProfile', () => {
    it('returns the user details and notes count without exposing the password', async () => {
      const userId = 'user123';
      const user = {
        _id: userId,
        name: 'Abdul Maalik',
        email: 'maalik@example.com',
        password: 'stored-hash',
      };

      sinon.stub(User, 'findById').resolves(user);
      const countStub = sinon.stub(Note, 'countDocuments').resolves(3);

      const result = await authService.getProfile(userId);

      expect(result).to.deep.equal({
        user: {
          id: userId,
          name: user.name,
          email: user.email,
        },
        notesCount: 3,
      });
      expect(result.user).to.not.have.property('password');
      expect(countStub.calledOnceWithExactly({ user: userId })).to.equal(true);
    });

    it('throws a 404 AppError when the user does not exist', async () => {
      sinon.stub(User, 'findById').resolves(null);
      const countStub = sinon.stub(Note, 'countDocuments');

      let error;
      try {
        await authService.getProfile('user123');
      } catch (err) {
        error = err;
      }

      expect(error).to.be.instanceOf(AppError);
      expect(error.status).to.equal(404);
      expect(error.message).to.equal('User not found');
      expect(countStub.called).to.equal(false);
    });
  });

  describe('updateProfile', () => {
    it('updates the user name and saves the user', async () => {
      const user = {
        _id: 'user123',
        name: 'Old Name',
        email: 'maalik@example.com',
        save: sinon.stub().resolves(),
      };

      sinon.stub(User, 'findById').resolves(user);

      const result = await authService.updateProfile('user123', { name: 'Updated Name' });

      expect(user.name).to.equal('Updated Name');
      expect(user.save.calledOnce).to.equal(true);
      expect(result.user).to.deep.equal({
        id: 'user123',
        name: 'Updated Name',
        email: 'maalik@example.com',
      });
      expect(result.user).to.not.have.property('password');
    });

    it('throws a 404 AppError when the user does not exist', async () => {
      sinon.stub(User, 'findById').resolves(null);

      let error;
      try {
        await authService.updateProfile('user123', { name: 'Updated Name' });
      } catch (err) {
        error = err;
      }

      expect(error).to.be.instanceOf(AppError);
      expect(error.status).to.equal(404);
      expect(error.message).to.equal('User not found');
    });
  });

  describe('changePassword', () => {
    const userId = 'user123';
    const currentPassword = 'oldPassword123';
    const newPassword = 'newPassword123';

    const createUser = () => ({
      _id: userId,
      name: 'Abdul Maalik',
      email: 'maalik@example.com',
      password: bcrypt.hashSync(currentPassword, 4),
    });

    it('changes the password and stores the new hashed password', async () => {
      const user = createUser();
      sinon.stub(User, 'findById').resolves(user);
      const updateStub = sinon.stub(User, 'updateOne').resolves({ matchedCount: 1 });

      const result = await authService.changePassword(userId, {
        currentPassword,
        newPassword,
      });

      expect(result).to.deep.equal({ message: 'Password changed successfully' });

      expect(updateStub.firstCall.args[0]).to.deep.equal({
        _id: userId,
        password: user.password,
      });

      const newPasswordHash = updateStub.firstCall.args[1].$set.password;

      expect(newPasswordHash).to.not.equal(newPassword);
      expect(bcrypt.compareSync(newPassword, newPasswordHash)).to.equal(true);
    });

    it('throws a 404 AppError when the user does not exist', async () => {
      sinon.stub(User, 'findById').resolves(null);
      const updateStub = sinon.stub(User, 'updateOne');

      let error;
      try {
        await authService.changePassword(userId, {
          currentPassword,
          newPassword,
        });
      } catch (err) {
        error = err;
      }

      expect(error).to.be.instanceOf(AppError);
      expect(error.status).to.equal(404);
      expect(error.message).to.equal('User not found');
      expect(updateStub.called).to.equal(false);
    });

    it('throws a 400 AppError when the current password is incorrect', async () => {
      sinon.stub(User, 'findById').resolves(createUser());
      const updateStub = sinon.stub(User, 'updateOne');

      let error;
      try {
        await authService.changePassword(userId, {
          currentPassword: 'wrongPassword123',
          newPassword,
        });
      } catch (err) {
        error = err;
      }

      expect(error).to.be.instanceOf(AppError);
      expect(error.status).to.equal(400);
      expect(error.message).to.equal('Current password is incorrect');
      expect(updateStub.called).to.equal(false);
    });

    it('throws a 400 AppError when the new password is the same as the current password', async () => {
      sinon.stub(User, 'findById').resolves(createUser());
      const updateStub = sinon.stub(User, 'updateOne');

      let error;
      try {
        await authService.changePassword(userId, {
          currentPassword,
          newPassword: currentPassword,
        });
      } catch (err) {
        error = err;
      }

      expect(error).to.be.instanceOf(AppError);
      expect(error.status).to.equal(400);
      expect(error.message).to.equal(
        'New password must be different from the current password'
      );
      expect(updateStub.called).to.equal(false);
    });

    it('throws a 409 AppError when the password was changed concurrently', async () => {
      sinon.stub(User, 'findById').resolves(createUser());
      sinon.stub(User, 'updateOne').resolves({ matchedCount: 0 });

      let error;
      try {
        await authService.changePassword(userId, {
          currentPassword,
          newPassword,
        });
      } catch (err) {
        error = err;
      }

      expect(error).to.be.instanceOf(AppError);
      expect(error.status).to.equal(409);
      expect(error.message).to.equal(
        'Password was changed concurrently, please retry'
      );
    });
  });
});
