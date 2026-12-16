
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
});
