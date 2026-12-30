const { expect } = require('chai');
const sinon = require('sinon');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../../models/User');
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
});
