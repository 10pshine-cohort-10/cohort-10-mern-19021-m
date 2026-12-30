const { expect } = require('chai');
const AppError = require('../../utils/AppError');

describe('AppError', () => {
  it('stores the status and message', () => {
    const err = new AppError(404, 'Note not found');
    expect(err.status).to.equal(404);
    expect(err.message).to.equal('Note not found');
  });

  it('is an instance of Error and AppError', () => {
    const err = new AppError(404, 'Note not found');
    expect(err).to.be.instanceOf(Error);
    expect(err).to.be.instanceOf(AppError);
  });

  it('has a stack trace string', () => {
    const err = new AppError(404, 'Note not found');
    expect(err.stack).to.be.a('string');
  });
});
