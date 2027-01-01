
const { expect } = require('chai');
const sinon = require('sinon');
const authService = require('../../services/authService');
const AppError = require('../../utils/AppError');
const authController = require('../../controllers/authController');

describe('authController', () => {
  let res;
  let next;

  beforeEach(() => {
    res = { status: sinon.stub().returnsThis(), json: sinon.spy() };
    next = sinon.spy();
  });

  afterEach(() => {
    sinon.restore();
  });

  describe('signup', () => {
    const body = { name: 'Abdul Maalik', email: 'maalik@example.com', password: 'password123' };

    it('responds with 201 and the service result', async () => {
      const result = { token: 'jwt-token', user: { id: 'user123' } };
      const signupStub = sinon.stub(authService, 'signup').resolves(result);

      await authController.signup({ body }, res, next);

      expect(signupStub.calledOnceWithExactly(body)).to.equal(true);
      expect(res.status.calledOnceWithExactly(201)).to.equal(true);
      expect(res.json.calledOnceWithExactly(result)).to.equal(true);
      expect(next.called).to.equal(false);
    });

    it('passes service errors to next', async () => {
      const error = new AppError(409, 'Email is already registered');
      sinon.stub(authService, 'signup').rejects(error);

      await authController.signup({ body }, res, next);

      expect(next.calledOnceWithExactly(error)).to.equal(true);
      expect(res.status.called).to.equal(false);
      expect(res.json.called).to.equal(false);
    });
  });

  describe('login', () => {
    const body = { email: 'maalik@example.com', password: 'password123' };

    it('responds with the service result', async () => {
      const result = { token: 'jwt-token', user: { id: 'user123' } };
      const loginStub = sinon.stub(authService, 'login').resolves(result);

      await authController.login({ body }, res, next);

      expect(loginStub.calledOnceWithExactly(body)).to.equal(true);
      expect(res.json.calledOnceWithExactly(result)).to.equal(true);
      expect(res.status.called).to.equal(false);
      expect(next.called).to.equal(false);
    });

    it('passes service errors to next', async () => {
      const error = new AppError(401, 'Invalid email or password');
      sinon.stub(authService, 'login').rejects(error);

      await authController.login({ body }, res, next);

      expect(next.calledOnceWithExactly(error)).to.equal(true);
      expect(res.json.called).to.equal(false);
      expect(res.status.called).to.equal(false);
    });
  });

  describe('getMe', () => {
    it('responds with the service result', async () => {
      const result = { user: { id: 'user123', name: 'Abdul Maalik' }, notesCount: 3 };
      const getProfileStub = sinon.stub(authService, 'getProfile').resolves(result);
      const req = { userId: 'user123' };

      await authController.getMe(req, res, next);

      expect(getProfileStub.calledOnceWithExactly('user123')).to.equal(true);
      expect(res.json.calledOnceWithExactly(result)).to.equal(true);
      expect(res.status.called).to.equal(false);
      expect(next.called).to.equal(false);
    });

    it('passes service errors to next', async () => {
      const error = new AppError(404, 'User not found');
      sinon.stub(authService, 'getProfile').rejects(error);
      const req = { userId: 'user123' };

      await authController.getMe(req, res, next);

      expect(next.calledOnceWithExactly(error)).to.equal(true);
      expect(res.json.called).to.equal(false);
      expect(res.status.called).to.equal(false);
    });
  });

  describe('updateMe', () => {
    it('responds with the service result', async () => {
      const body = { name: 'Updated Name' };
      const result = { user: { id: 'user123', name: 'Updated Name' } };
      const updateProfileStub = sinon.stub(authService, 'updateProfile').resolves(result);
      const req = { userId: 'user123', body };

      await authController.updateMe(req, res, next);

      expect(updateProfileStub.calledOnceWithExactly('user123', body)).to.equal(true);
      expect(res.json.calledOnceWithExactly(result)).to.equal(true);
      expect(res.status.called).to.equal(false);
      expect(next.called).to.equal(false);
    });

    it('passes service errors to next', async () => {
      const error = new AppError(404, 'User not found');
      sinon.stub(authService, 'updateProfile').rejects(error);
      const req = { userId: 'user123', body: { name: 'Updated Name' } };

      await authController.updateMe(req, res, next);

      expect(next.calledOnceWithExactly(error)).to.equal(true);
      expect(res.json.called).to.equal(false);
      expect(res.status.called).to.equal(false);
    });
  });

  describe('changePassword', () => {
    it('responds with the service result', async () => {
      const body = { currentPassword: 'oldPassword123', newPassword: 'newPassword123' };
      const result = { message: 'Password changed successfully' };
      const changePasswordStub = sinon.stub(authService, 'changePassword').resolves(result);
      const req = { userId: 'user123', body };

      await authController.changePassword(req, res, next);

      expect(changePasswordStub.calledOnceWithExactly('user123', body)).to.equal(true);
      expect(res.json.calledOnceWithExactly(result)).to.equal(true);
      expect(res.status.called).to.equal(false);
      expect(next.called).to.equal(false);
    });

    it('passes service errors to next', async () => {
      const error = new AppError(400, 'Current password is incorrect');
      sinon.stub(authService, 'changePassword').rejects(error);
      const req = {
        userId: 'user123',
        body: { currentPassword: 'wrongPassword', newPassword: 'newPassword123' },
      };

      await authController.changePassword(req, res, next);

      expect(next.calledOnceWithExactly(error)).to.equal(true);
      expect(res.json.called).to.equal(false);
      expect(res.status.called).to.equal(false);
    });
  });
});
