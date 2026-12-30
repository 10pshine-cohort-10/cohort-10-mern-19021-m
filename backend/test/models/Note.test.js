const { expect } = require('chai');
const Note = require('../../models/Note');

describe('Note model', () => {
  const userId = '507f1f77bcf86cd799439011';

  it('is valid with a user and a title', async () => {
    const note = new Note({ user: userId, title: 'My note' });
    expect(await note.validate()).to.equal(undefined);
  });

  it('defaults content to an empty string', async () => {
    const note = new Note({ user: userId, title: 'My note' });
    expect(note.content).to.equal('');
    expect(await note.validate()).to.equal(undefined);
  });

  it('requires a user', async () => {
    const note = new Note({ title: 'My note' });
    const error = await note.validate().catch((err) => err);

    expect(error.errors).to.have.property('user');
  });

  it('requires a title', async () => {
    const note = new Note({ user: userId });
    const error = await note.validate().catch((err) => err);

    expect(error.errors).to.have.property('title');
  });

  it('trims whitespace around the title', async () => {
    const note = new Note({ user: userId, title: '  Hi  ' });

    expect(note.title).to.equal('Hi');
    expect(await note.validate()).to.equal(undefined);
  });

  it('rejects a title containing only spaces', async () => {
    const note = new Note({ user: userId, title: '   ' });
    const error = await note.validate().catch((err) => err);

    expect(error.errors).to.have.property('title');
  });

  it('accepts a title containing exactly 100 emoji', async () => {
    const note = new Note({ user: userId, title: '😀'.repeat(100) });
    expect(await note.validate()).to.equal(undefined);
  });

  it('rejects a title containing 101 emoji', async () => {
    const note = new Note({ user: userId, title: '😀'.repeat(101) });
    const error = await note.validate().catch((err) => err);

    expect(error.errors.title.message).to.equal(
      'Title must be at most 100 characters'
    );
  });

  it('rejects an invalid user ObjectId', async () => {
    const note = new Note({ user: 'not-an-id', title: 'My note' });
    const error = await note.validate().catch((err) => err);

    expect(error.errors).to.have.property('user');
  });

  it('accepts a title with surrounding spaces when trimmed length is 100', async () => {
    const note = new Note({
      user: userId,
      title: `  ${'a'.repeat(100)}  `,
    });

    expect(note.title).to.equal('a'.repeat(100));
    expect(await note.validate()).to.equal(undefined);
  });
});
