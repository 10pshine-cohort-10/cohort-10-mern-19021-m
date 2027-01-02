const { expect } = require('chai');
const sinon = require('sinon');
const Note = require('../../models/Note');
const AppError = require('../../utils/AppError');
const logger = require('../../utils/logger');
const noteService = require('../../services/noteService');

describe('noteService', () => {
  afterEach(() => {
    sinon.restore();
  });

  describe('listNotes', () => {
    const buildQuery = (items) => ({
      collation: sinon.stub().returnsThis(),
      sort: sinon.stub().returnsThis(),
      skip: sinon.stub().returnsThis(),
      limit: sinon.stub().resolves(items),
    });

    it('lists only the notes of the given user with pagination info', async () => {
      const items = [{ _id: 'n1' }, { _id: 'n2' }];
      const query = buildQuery(items);
      const findStub = sinon.stub(Note, 'find').returns(query);
      sinon.stub(Note, 'countDocuments').resolves(25);

      const result = await noteService.listNotes('user123', { page: 2, limit: 10 });

      expect(findStub.calledOnceWithExactly({ user: 'user123' })).to.equal(true);
      expect(query.skip.calledOnceWithExactly(10)).to.equal(true);
      expect(query.limit.calledOnceWithExactly(10)).to.equal(true);
      expect(result).to.deep.equal({ items, page: 2, limit: 10, total: 25, totalPages: 3 });
    });

    it('searches titles and content using a case-insensitive filter', async () => {
      const query = buildQuery([]);
      const findStub = sinon.stub(Note, 'find').returns(query);
      sinon.stub(Note, 'countDocuments').resolves(0);

      await noteService.listNotes('user123', { search: 'hello', page: 1, limit: 10 });

      expect(findStub.firstCall.args[0]).to.deep.equal({
        user: 'user123',
        $or: [
          { title: { $regex: 'hello', $options: 'i' } },
          { content: { $regex: 'hello', $options: 'i' } },
        ],
      });
    });

    it('escapes special regex characters in the search query', async () => {
      const query = buildQuery([]);
      const findStub = sinon.stub(Note, 'find').returns(query);
      sinon.stub(Note, 'countDocuments').resolves(0);

      await noteService.listNotes('user123', { search: 'a.b', page: 1, limit: 10 });

      expect(findStub.firstCall.args[0].$or[0].title.$regex).to.equal('a\\.b');
      expect(findStub.firstCall.args[0].$or[1].content.$regex).to.equal('a\\.b');
    });

    it('sorts notes by updatedAt and _id in descending order', async () => {
      const query = buildQuery([]);
      sinon.stub(Note, 'find').returns(query);
      sinon.stub(Note, 'countDocuments').resolves(0);

      await noteService.listNotes('user123', { page: 1, limit: 10 });

      expect(query.sort.calledOnceWithExactly({ updatedAt: -1, _id: -1 })).to.equal(true);
    });

    it('returns zero totalPages when there are no notes', async () => {
      const query = buildQuery([]);
      sinon.stub(Note, 'find').returns(query);
      sinon.stub(Note, 'countDocuments').resolves(0);

      const result = await noteService.listNotes('user123', { page: 1, limit: 10 });

      expect(result.total).to.equal(0);
      expect(result.totalPages).to.equal(0);
    });

    it('does not apply search filter when search is empty', async () => {
      const query = buildQuery([]);
      const findStub = sinon.stub(Note, 'find').returns(query);
      sinon.stub(Note, 'countDocuments').resolves(0);

      await noteService.listNotes('user123', { search: '', page: 1, limit: 10 });

      expect(findStub.calledOnceWithExactly({ user: 'user123' })).to.equal(true);
    });

    it('filters notes from the last 7 days when period is week', async () => {
      sinon.useFakeTimers(new Date('2027-01-31T00:00:00.000Z'));
      const query = buildQuery([]);
      const findStub = sinon.stub(Note, 'find').returns(query);
      sinon.stub(Note, 'countDocuments').resolves(0);

      await noteService.listNotes('user123', { page: 1, limit: 10, period: 'week' });

      expect(findStub.firstCall.args[0]).to.deep.equal({
        user: 'user123',
        updatedAt: { $gte: new Date('2027-01-24T00:00:00.000Z') },
      });
    });

    it('filters notes from the last 30 days when period is month', async () => {
      sinon.useFakeTimers(new Date('2027-01-31T00:00:00.000Z'));
      const query = buildQuery([]);
      const findStub = sinon.stub(Note, 'find').returns(query);
      sinon.stub(Note, 'countDocuments').resolves(0);

      await noteService.listNotes('user123', { page: 1, limit: 10, period: 'month' });

      expect(findStub.firstCall.args[0]).to.deep.equal({
        user: 'user123',
        updatedAt: { $gte: new Date('2027-01-01T00:00:00.000Z') },
      });
    });

    it('does not apply an updatedAt filter when period is all', async () => {
      const query = buildQuery([]);
      const findStub = sinon.stub(Note, 'find').returns(query);
      sinon.stub(Note, 'countDocuments').resolves(0);

      await noteService.listNotes('user123', { page: 1, limit: 10, period: 'all' });

      expect(findStub.calledOnceWithExactly({ user: 'user123' })).to.equal(true);
    });

    it('sorts notes by updatedAt and _id in ascending order when sort is oldest', async () => {
      const query = buildQuery([]);
      sinon.stub(Note, 'find').returns(query);
      sinon.stub(Note, 'countDocuments').resolves(0);

      await noteService.listNotes('user123', { page: 1, limit: 10, sort: 'oldest' });

      expect(query.sort.calledOnceWithExactly({ updatedAt: 1, _id: 1 })).to.equal(true);
      expect(query.collation.called).to.equal(false);
    });

    it('sorts notes by title with case-insensitive collation when sort is title', async () => {
      const query = buildQuery([]);
      sinon.stub(Note, 'find').returns(query);
      sinon.stub(Note, 'countDocuments').resolves(0);

      await noteService.listNotes('user123', { page: 1, limit: 10, sort: 'title' });

      expect(query.sort.calledOnceWithExactly({ title: 1, _id: 1 })).to.equal(true);
      expect(query.collation.calledOnceWithExactly({ locale: 'en', strength: 2 })).to.equal(true);
    });

    it('applies search and period filters to find and countDocuments', async () => {
      sinon.useFakeTimers(new Date('2027-01-31T00:00:00.000Z'));
      const query = buildQuery([]);
      const findStub = sinon.stub(Note, 'find').returns(query);
      const countStub = sinon.stub(Note, 'countDocuments').resolves(0);

      await noteService.listNotes('user123', {
        search: 'hello',
        page: 1,
        limit: 10,
        period: 'week',
      });

      expect(findStub.firstCall.args[0]).to.deep.include({
        user: 'user123',
        updatedAt: { $gte: new Date('2027-01-24T00:00:00.000Z') },
      });
      expect(findStub.firstCall.args[0].$or).to.deep.equal([
        { title: { $regex: 'hello', $options: 'i' } },
        { content: { $regex: 'hello', $options: 'i' } },
      ]);
      expect(countStub.calledOnceWithExactly(findStub.firstCall.args[0])).to.equal(true);
    });
  });

  describe('getNote', () => {
    it('returns the note belonging to the given user', async () => {
      const note = { _id: 'note123', user: 'user123' };
      const findOneStub = sinon.stub(Note, 'findOne').resolves(note);

      const result = await noteService.getNote('user123', 'note123');

      expect(findOneStub.calledOnceWithExactly({ _id: 'note123', user: 'user123' })).to.equal(true);
      expect(result).to.equal(note);
    });

    it('throws a 404 AppError when the note is not found', async () => {
      sinon.stub(Note, 'findOne').resolves(null);

      let error;
      try {
        await noteService.getNote('user123', 'note123');
      } catch (err) {
        error = err;
      }

      expect(error).to.be.instanceOf(AppError);
      expect(error.status).to.equal(404);
      expect(error.message).to.equal('Note not found');
    });
  });

  describe('createNote', () => {
    it('creates a note with the given user and sanitized content', async () => {
      const input = { title: 'Test note', content: '<p>Hello</p><script>alert("x")</script>' };
      const note = { _id: 'note123', title: 'Test note', content: '<p>Hello</p>', user: 'user123' };
      const createStub = sinon.stub(Note, 'create').resolves(note);
      const loggerStub = sinon.stub(logger, 'info');

      const result = await noteService.createNote('user123', input);

      expect(createStub.calledOnceWithExactly({
        title: 'Test note',
        content: '<p>Hello</p>',
        user: 'user123',
      })).to.equal(true);
      expect(loggerStub.calledOnceWithExactly(
        { userId: 'user123', noteId: note._id },
        'Note created'
      )).to.equal(true);
      expect(result).to.equal(note);
    });

    it('does not add content when content is undefined', async () => {
      const input = { title: 'Test note' };
      const note = { _id: 'note123', title: 'Test note', user: 'user123' };
      const createStub = sinon.stub(Note, 'create').resolves(note);
      sinon.stub(logger, 'info');

      await noteService.createNote('user123', input);

      expect(createStub.calledOnceWithExactly({
        title: 'Test note',
        user: 'user123',
      })).to.equal(true);
    });
  });

  describe('updateNote', () => {
    it('updates the note belonging to the given user with sanitized content', async () => {
      const input = { title: 'Updated note', content: '<p>Updated</p><script>alert("x")</script>' };
      const note = { _id: 'note123', title: 'Updated note', content: '<p>Updated</p>', user: 'user123' };
      const updateStub = sinon.stub(Note, 'findOneAndUpdate').resolves(note);
      const loggerStub = sinon.stub(logger, 'info');

      const result = await noteService.updateNote('user123', 'note123', input);

      expect(updateStub.calledOnceWithExactly(
        { _id: 'note123', user: 'user123' },
        { title: 'Updated note', content: '<p>Updated</p>' },
        { returnDocument: 'after', runValidators: true }
      )).to.equal(true);
      expect(loggerStub.calledOnceWithExactly(
        { userId: 'user123', noteId: 'note123' },
        'Note updated'
      )).to.equal(true);
      expect(result).to.equal(note);
    });

    it('does not add content when content is undefined', async () => {
      const updateStub = sinon.stub(Note, 'findOneAndUpdate').resolves({ _id: 'note123' });
      sinon.stub(logger, 'info');

      await noteService.updateNote('user123', 'note123', { title: 'Updated note' });

      expect(updateStub.firstCall.args[1]).to.deep.equal({ title: 'Updated note' });
      expect(updateStub.firstCall.args[1]).to.not.have.property('content');
    });

    it('throws a 404 AppError when the note is not found', async () => {
      sinon.stub(Note, 'findOneAndUpdate').resolves(null);

      let error;
      try {
        await noteService.updateNote('user123', 'note123', { title: 'Updated note' });
      } catch (err) {
        error = err;
      }

      expect(error).to.be.instanceOf(AppError);
      expect(error.status).to.equal(404);
      expect(error.message).to.equal('Note not found');
    });
  });

  describe('deleteNote', () => {
    it('deletes the note belonging to the given user', async () => {
      const note = { _id: 'note123', user: 'user123' };
      const deleteStub = sinon.stub(Note, 'findOneAndDelete').resolves(note);
      const loggerStub = sinon.stub(logger, 'info');

      await noteService.deleteNote('user123', 'note123');

      expect(deleteStub.calledOnceWithExactly({ _id: 'note123', user: 'user123' })).to.equal(true);
      expect(loggerStub.calledOnceWithExactly(
        { userId: 'user123', noteId: 'note123' },
        'Note deleted'
      )).to.equal(true);
    });

    it('throws a 404 AppError when the note is not found', async () => {
      sinon.stub(Note, 'findOneAndDelete').resolves(null);

      let error;
      try {
        await noteService.deleteNote('user123', 'note123');
      } catch (err) {
        error = err;
      }

      expect(error).to.be.instanceOf(AppError);
      expect(error.status).to.equal(404);
      expect(error.message).to.equal('Note not found');
    });
  });
});