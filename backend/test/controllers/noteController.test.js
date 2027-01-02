const { expect } = require('chai');
const sinon = require('sinon');
const noteService = require('../../services/noteService');
const AppError = require('../../utils/AppError');
const noteController = require('../../controllers/noteController');

describe('noteController', () => {
  let res;
  let next;

  beforeEach(() => {
    res = { status: sinon.stub().returnsThis(), json: sinon.spy(), send: sinon.spy() };
    next = sinon.spy();
  });

  afterEach(() => {
    sinon.restore();
  });

  describe('list', () => {
    it('lists notes for the user with the parsed query', async () => {
      const result = { items: [], page: 2, limit: 20, total: 0, totalPages: 0 };
      const listStub = sinon.stub(noteService, 'listNotes').resolves(result);
      const req = { userId: 'user123', query: { page: '2' } };

      await noteController.list(req, res, next);

      expect(listStub.calledOnce).to.equal(true);
      expect(listStub.firstCall.args[0]).to.equal('user123');
      expect(listStub.firstCall.args[1]).to.include({ page: 2, limit: 20 });
      expect(res.json.calledOnceWithExactly(result)).to.equal(true);
    });

    it('passes sort and period values to the service', async () => {
      const result = { items: [], page: 1, limit: 20, total: 0, totalPages: 0 };
      const listStub = sinon.stub(noteService, 'listNotes').resolves(result);
      const req = { userId: 'user123', query: { sort: 'title', period: 'week' } };

      await noteController.list(req, res, next);

      expect(listStub.calledOnce).to.equal(true);
      expect(listStub.firstCall.args[1]).to.include({ sort: 'title', period: 'week' });
      expect(res.json.calledOnceWithExactly(result)).to.equal(true);
    });

    it('passes a 400 AppError to next for an invalid query', async () => {
      const listStub = sinon.stub(noteService, 'listNotes');
      const req = { userId: 'user123', query: { page: '0' } };

      await noteController.list(req, res, next);

      expect(next.calledOnce).to.equal(true);
      expect(next.firstCall.args[0]).to.be.instanceOf(AppError);
      expect(next.firstCall.args[0].status).to.equal(400);
      expect(listStub.called).to.equal(false);
    });

    it('rejects an invalid sort value before calling the service', async () => {
      const listStub = sinon.stub(noteService, 'listNotes');
      const req = { userId: 'user123', query: { sort: 'random' } };

      await noteController.list(req, res, next);

      expect(next.calledOnce).to.equal(true);
      expect(next.firstCall.args[0]).to.be.instanceOf(AppError);
      expect(next.firstCall.args[0].status).to.equal(400);
      expect(listStub.called).to.equal(false);
    });

    it('passes service errors to next', async () => {
      const error = new Error('Failed to list notes');
      sinon.stub(noteService, 'listNotes').rejects(error);
      const req = { userId: 'user123', query: {} };

      await noteController.list(req, res, next);

      expect(next.calledOnceWithExactly(error)).to.equal(true);
    });
  });

  describe('get', () => {
    it('responds with the requested note', async () => {
      const note = { _id: 'note123', title: 'Test note' };
      const getStub = sinon.stub(noteService, 'getNote').resolves(note);
      const req = { userId: 'user123', params: { id: 'note123' } };

      await noteController.get(req, res, next);

      expect(getStub.calledOnceWithExactly('user123', 'note123')).to.equal(true);
      expect(res.json.calledOnceWithExactly(note)).to.equal(true);
    });

    it('passes service errors to next', async () => {
      const error = new Error('Failed to get note');
      sinon.stub(noteService, 'getNote').rejects(error);
      const req = { userId: 'user123', params: { id: 'note123' } };

      await noteController.get(req, res, next);

      expect(next.calledOnceWithExactly(error)).to.equal(true);
    });
  });

  describe('create', () => {
    it('responds with 201 and the created note', async () => {
      const note = { _id: 'note123', title: 'Test note' };
      const createStub = sinon.stub(noteService, 'createNote').resolves(note);
      const req = { userId: 'user123', body: { title: 'Test note' } };

      await noteController.create(req, res, next);

      expect(createStub.calledOnceWithExactly('user123', req.body)).to.equal(true);
      expect(res.status.calledOnceWithExactly(201)).to.equal(true);
      expect(res.json.calledOnceWithExactly(note)).to.equal(true);
    });

    it('passes service errors to next', async () => {
      const error = new Error('Failed to create note');
      sinon.stub(noteService, 'createNote').rejects(error);
      const req = { userId: 'user123', body: { title: 'Test note' } };

      await noteController.create(req, res, next);

      expect(next.calledOnceWithExactly(error)).to.equal(true);
    });
  });

  describe('update', () => {
    it('responds with the updated note', async () => {
      const note = { _id: 'note123', title: 'Updated note' };
      const updateStub = sinon.stub(noteService, 'updateNote').resolves(note);
      const req = {
        userId: 'user123',
        params: { id: 'note123' },
        body: { title: 'Updated note' },
      };

      await noteController.update(req, res, next);

      expect(updateStub.calledOnceWithExactly('user123', 'note123', req.body)).to.equal(true);
      expect(res.json.calledOnceWithExactly(note)).to.equal(true);
    });

    it('passes service errors to next', async () => {
      const error = new Error('Failed to update note');
      sinon.stub(noteService, 'updateNote').rejects(error);
      const req = {
        userId: 'user123',
        params: { id: 'note123' },
        body: { title: 'Updated note' },
      };

      await noteController.update(req, res, next);

      expect(next.calledOnceWithExactly(error)).to.equal(true);
    });
  });

  describe('remove', () => {
    it('responds with 204 and no content', async () => {
      const deleteStub = sinon.stub(noteService, 'deleteNote').resolves();
      const req = { userId: 'user123', params: { id: 'note123' } };

      await noteController.remove(req, res, next);

      expect(deleteStub.calledOnceWithExactly('user123', 'note123')).to.equal(true);
      expect(res.status.calledOnceWithExactly(204)).to.equal(true);
      expect(res.send.calledOnce).to.equal(true);
      expect(res.json.called).to.equal(false);
    });

    it('passes service errors to next', async () => {
      const error = new Error('Failed to delete note');
      sinon.stub(noteService, 'deleteNote').rejects(error);
      const req = { userId: 'user123', params: { id: 'note123' } };

      await noteController.remove(req, res, next);

      expect(next.calledOnceWithExactly(error)).to.equal(true);
    });
  });
});
