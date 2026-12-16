const { expect } = require('chai');
const sinon = require('sinon');
const { z } = require('zod');
const validate = require('../../middleware/validate');
const AppError = require('../../utils/AppError');

describe('validate middleware', () => {
  const schema = z.object({ name: z.string().trim().min(2, 'Name too short') });

  it('calls next without an error and replaces req.body with the parsed data', () => {
    const req = { body: { name: '  Maalik  ' } };
    const next = sinon.spy();

    validate(schema)(req, {}, next);

    expect(next.calledOnce).to.equal(true);
    expect(next.firstCall.args).to.have.lengthOf(0);
    expect(req.body).to.deep.equal({ name: 'Maalik' });
  });

  it('passes a 400 AppError to next when the body is invalid', () => {
    const req = { body: { name: 'A' } };
    const next = sinon.spy();

    validate(schema)(req, {}, next);

    expect(next.calledOnce).to.equal(true);
    const err = next.firstCall.args[0];
    expect(err).to.be.instanceOf(AppError);
    expect(err.status).to.equal(400);
    expect(err.message).to.equal('Name too short');
  });

  it('does not modify req.body when validation fails', () => {
    const req = { body: { name: 'A' } };
    const originalBody = { ...req.body };
    const next = sinon.spy();

    validate(schema)(req, {}, next);

    expect(next.calledOnce).to.equal(true);
    expect(req.body).to.deep.equal(originalBody);
  });

  it('passes a 400 AppError when req.body is undefined', () => {
    const req = { body: undefined };
    const next = sinon.spy();

    validate(schema)(req, {}, next);

    expect(next.calledOnce).to.equal(true);
    expect(next.firstCall.args[0]).to.be.instanceOf(AppError);
    expect(next.firstCall.args[0].status).to.equal(400);
  });
});
