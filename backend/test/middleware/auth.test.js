
const { expect } = require('chai');
const sinon = require('sinon');
const jwt = require('jsonwebtoken');
const auth = require('../../middleware/auth');

describe('auth middleware', () => {
  let res;

  beforeEach(() => {
    res = { status: sinon.stub().returnsThis(), json: sinon.spy() };
  });

  it('sets req.userId and calls next for a valid token', () => {
    const token = jwt.sign({ id: 'user123' }, process.env.JWT_SECRET);
    const req = { headers: { authorization: `Bearer ${token}` } };
    const next = sinon.spy();

    auth(req, res, next);

    expect(req.userId).to.equal('user123');
    expect(next.calledOnce).to.equal(true);
    expect(res.status.called).to.equal(false);
  });

  it('responds with 401 when the token is missing', () => {
    const req = { headers: {} };
    const next = sinon.spy();

    auth(req, res, next);

    expect(res.status.calledOnceWithExactly(401)).to.equal(true);
    expect(res.json.calledOnceWithExactly({ message: 'Not authorized, token missing' })).to.equal(true);
    expect(next.called).to.equal(false);
  });

  it('responds with 401 when the authorization scheme is Basic', () => {
    const req = { headers: { authorization: 'Basic abc' } };
    const next = sinon.spy();

    auth(req, res, next);

    expect(res.status.calledOnceWithExactly(401)).to.equal(true);
    expect(res.json.calledOnceWithExactly({ message: 'Not authorized, token missing' })).to.equal(true);
    expect(next.called).to.equal(false);
  });

  it('responds with 401 when the Bearer token is empty', () => {
    const req = { headers: { authorization: 'Bearer ' } };
    const next = sinon.spy();

    auth(req, res, next);

    expect(res.status.calledOnceWithExactly(401)).to.equal(true);
    expect(res.json.calledOnceWithExactly({ message: 'Not authorized, token missing' })).to.equal(true);
    expect(next.called).to.equal(false);
  });

  it('accepts a lowercase bearer authorization scheme', () => {
    const token = jwt.sign({ id: 'user123' }, process.env.JWT_SECRET);
    const req = { headers: { authorization: `bearer ${token}` } };
    const next = sinon.spy();

    auth(req, res, next);

    expect(req.userId).to.equal('user123');
    expect(next.calledOnce).to.equal(true);
    expect(res.status.called).to.equal(false);
  });

  it('responds with 401 when the token is invalid', () => {
    const req = { headers: { authorization: 'Bearer garbage' } };
    const next = sinon.spy();

    auth(req, res, next);

    expect(res.status.calledOnceWithExactly(401)).to.equal(true);
    expect(res.json.calledOnceWithExactly({ message: 'Not authorized, token invalid' })).to.equal(true);
    expect(next.called).to.equal(false);
  });

  it('responds with 401 when the token has expired', () => {
    const token = jwt.sign({ id: 'user123' }, process.env.JWT_SECRET, { expiresIn: -10 });
    const req = { headers: { authorization: `Bearer ${token}` } };
    const next = sinon.spy();

    auth(req, res, next);

    expect(res.status.calledOnceWithExactly(401)).to.equal(true);
    expect(res.json.calledOnceWithExactly({ message: 'Not authorized, token invalid' })).to.equal(true);
    expect(next.called).to.equal(false);
  });

  it('responds with 401 when the token is signed with a different secret', () => {
    const token = jwt.sign({ id: 'user123' }, 'wrong-secret');
    const req = { headers: { authorization: `Bearer ${token}` } };
    const next = sinon.spy();

    auth(req, res, next);

    expect(res.status.calledOnceWithExactly(401)).to.equal(true);
    expect(res.json.calledOnceWithExactly({ message: 'Not authorized, token invalid' })).to.equal(true);
    expect(next.called).to.equal(false);
  });
});
