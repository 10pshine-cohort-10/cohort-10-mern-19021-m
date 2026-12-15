const { expect } = require('chai');
const sinon = require('sinon');
const errorHandler = require('../../middleware/errorHandler');
const AppError = require('../../utils/AppError');
const logger = require('../../utils/logger');

describe('errorHandler middleware', () => {
  let req;
  let res;

  beforeEach(() => {
    req = { log: { warn: sinon.spy(), error: sinon.spy() } };
    res = { status: sinon.stub().returnsThis(), json: sinon.spy() };
  });

  afterEach(() => {
    sinon.restore();
  });

  it('responds with the status and message of an AppError', () => {
    errorHandler(new AppError(404, 'Note not found'), req, res, sinon.spy());

    expect(res.status.calledOnceWithExactly(404)).to.equal(true);
    expect(res.json.calledOnceWithExactly({ message: 'Note not found' })).to.equal(true);
  });

  it('logs a warning, not an error, for client errors', () => {
    errorHandler(new AppError(404, 'Note not found'), req, res, sinon.spy());

    expect(req.log.warn.calledOnce).to.equal(true);
    expect(req.log.error.called).to.equal(false);
  });

  it('responds with a generic 500 error for an unexpected error', () => {
    errorHandler(new Error('secret db detail'), req, res, sinon.spy());

    expect(res.status.calledOnceWithExactly(500)).to.equal(true);
    expect(res.json.calledOnceWithExactly({ message: 'Internal server error' })).to.equal(true);
    expect(req.log.error.calledOnce).to.equal(true);
    expect(req.log.warn.called).to.equal(false);
  });

  it('responds with a generic message for an AppError with status 500', () => {
    errorHandler(new AppError(500, 'DB exploded'), req, res, sinon.spy());

    expect(res.status.calledOnceWithExactly(500)).to.equal(true);
    expect(res.json.calledOnceWithExactly({ message: 'Internal server error' })).to.equal(true);
  });

  it('responds with 400 for malformed JSON request bodies', () => {
    const err = new Error('Invalid JSON');
    err.type = 'entity.parse.failed';

    errorHandler(err, req, res, sinon.spy());

    expect(res.status.calledOnceWithExactly(400)).to.equal(true);
    expect(res.json.calledOnceWithExactly({ message: 'Malformed JSON request body' })).to.equal(true);
  });

  it('responds with 409 for duplicate key errors', () => {
    const err = new Error('Duplicate key');
    err.code = 11000;

    errorHandler(err, req, res, sinon.spy());

    expect(res.status.calledOnceWithExactly(409)).to.equal(true);
    expect(res.json.calledOnceWithExactly({ message: 'Email is already registered' })).to.equal(true);
  });

  it('uses the actual logger when req.log is unavailable', () => {
    const loggerWarnStub = sinon.stub(logger, 'warn');
    const reqWithoutLogger = {};

    errorHandler(new AppError(404, 'Note not found'), reqWithoutLogger, res, sinon.spy());

    expect(res.status.calledOnceWithExactly(404)).to.equal(true);
    expect(res.json.calledOnceWithExactly({ message: 'Note not found' })).to.equal(true);
    expect(loggerWarnStub.calledOnce).to.equal(true);
  });

  it('logs the original error object for server errors', () => {
    const err = new Error('secret db detail');

    errorHandler(err, req, res, sinon.spy());

    expect(req.log.error.calledOnce).to.equal(true);
    expect(req.log.error.firstCall.args[0].err).to.equal(err);
  });

  it('keeps the status and message of other client errors', () => {
    const err = new Error('Payload too large');
    err.status = 413;

    errorHandler(err, req, res, sinon.spy());

    expect(res.status.calledOnceWithExactly(413)).to.equal(true);
    expect(res.json.calledOnceWithExactly({ message: 'Payload too large' })).to.equal(true);
  });
});