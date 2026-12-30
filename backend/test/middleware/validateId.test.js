const { expect } = require('chai');
const sinon = require('sinon');
const validateId = require('../../middleware/validateId');
const AppError = require('../../utils/AppError');

describe('validateId middleware', () => {
  it('calls next without an error for a valid ObjectId', () => {
    const req = { params: { id: '507f1f77bcf86cd799439011' } };
    const next = sinon.spy();

    validateId(req, {}, next);

    expect(next.calledOnce).to.equal(true);
    expect(next.firstCall.args).to.have.lengthOf(0);
  });

  it('passes a 400 AppError with the right message for an invalid id', () => {
    const req = { params: { id: 'abc' } };
    const next = sinon.spy();

    validateId(req, {}, next);

    expect(next.calledOnce).to.equal(true);
    const err = next.firstCall.args[0];
    expect(err).to.be.instanceOf(AppError);
    expect(err.status).to.equal(400);
    expect(err.message).to.equal('Invalid note id');
  });

  it('passes a 400 AppError when the id is missing', () => {
    const req = { params: {} };
    const next = sinon.spy();

    validateId(req, {}, next);

    expect(next.calledOnce).to.equal(true);
    const err = next.firstCall.args[0];
    expect(err).to.be.instanceOf(AppError);
    expect(err.status).to.equal(400);
    expect(err.message).to.equal('Invalid note id');
  });

  it('rejects a 24-character non-hexadecimal id', () => {
    const req = { params: { id: 'z'.repeat(24) } };
    const next = sinon.spy();

    validateId(req, {}, next);

    expect(next.calledOnce).to.equal(true);
    const err = next.firstCall.args[0];
    expect(err).to.be.instanceOf(AppError);
    expect(err.status).to.equal(400);
    expect(err.message).to.equal('Invalid note id');
  });

  it('rejects a 12-character string that is not a hex id', () => {
    const req = { params: { id: 'abcdefghijkl' } };
    const next = sinon.spy();

    validateId(req, {}, next);

    expect(next.calledOnce).to.equal(true);
    const err = next.firstCall.args[0];
    expect(err).to.be.instanceOf(AppError);
    expect(err.status).to.equal(400);
    expect(err.message).to.equal('Invalid note id');
  });
});
