const { expect } = require('chai');
const {
  createNoteSchema,
  updateNoteSchema,
  listQuerySchema,
} = require('../../validators/noteValidator');

describe('noteValidator', () => {
  describe('createNoteSchema', () => {
    it('accepts a valid title and content', () => {
      const result = createNoteSchema.safeParse({ title: 'My note', content: '<p>Hello</p>' });
      expect(result.success).to.equal(true);
    });

    it('defaults content to an empty string', () => {
      const result = createNoteSchema.safeParse({ title: 'My note' });
      expect(result.success).to.equal(true);
      expect(result.data.content).to.equal('');
    });

    it('rejects a title containing only spaces', () => {
      const result = createNoteSchema.safeParse({ title: '   ' });
      expect(result.success).to.equal(false);
      expect(result.error.issues[0].message).to.equal('Title is required');
    });

    it('rejects a title longer than 100 characters', () => {
      const result = createNoteSchema.safeParse({ title: 'a'.repeat(101) });
      expect(result.success).to.equal(false);
    });

    it('rejects content longer than 100000 characters', () => {
      const result = createNoteSchema.safeParse({ title: 'My note', content: 'a'.repeat(100001) });
      expect(result.success).to.equal(false);
    });

    it('rejects a missing title', () => {
      const result = createNoteSchema.safeParse({ content: '<p>Hello</p>' });
      expect(result.success).to.equal(false);
    });
  });

  describe('updateNoteSchema', () => {
    it('rejects an empty update object', () => {
      const result = updateNoteSchema.safeParse({});
      expect(result.success).to.equal(false);
      expect(result.error.issues[0].message).to.equal('Provide at least one field to update');
    });

    it('accepts an update with only a title', () => {
      const result = updateNoteSchema.safeParse({ title: 'Updated title' });
      expect(result.success).to.equal(true);
    });

    it('accepts an update with only content', () => {
      const result = updateNoteSchema.safeParse({ content: '<p>Updated content</p>' });
      expect(result.success).to.equal(true);
    });

    it('rejects an empty title', () => {
      const result = updateNoteSchema.safeParse({ title: '' });
      expect(result.success).to.equal(false);
    });

    it('rejects an update containing only an unknown field', () => {
      const result = updateNoteSchema.safeParse({ foo: 'x' });
      expect(result.success).to.equal(false);
    });
  });

  describe('listQuerySchema', () => {
    it('applies default page and limit', () => {
      const result = listQuerySchema.safeParse({});
      expect(result.success).to.equal(true);
      expect(result.data.page).to.equal(1);
      expect(result.data.limit).to.equal(20);
    });

    it('applies default sort and period', () => {
      const result = listQuerySchema.safeParse({});
      expect(result.success).to.equal(true);
      expect(result.data.sort).to.equal('newest');
      expect(result.data.period).to.equal('all');
    });

    it('accepts oldest and title sort values', () => {
      expect(listQuerySchema.safeParse({ sort: 'oldest' }).success).to.equal(true);
      expect(listQuerySchema.safeParse({ sort: 'title' }).success).to.equal(true);
    });

    it('rejects an invalid sort value', () => {
      const result = listQuerySchema.safeParse({ sort: 'random' });
      expect(result.success).to.equal(false);
    });

    it('accepts week and month period values', () => {
      expect(listQuerySchema.safeParse({ period: 'week' }).success).to.equal(true);
      expect(listQuerySchema.safeParse({ period: 'month' }).success).to.equal(true);
    });

    it('rejects an invalid period value', () => {
      const result = listQuerySchema.safeParse({ period: 'year' });
      expect(result.success).to.equal(false);
    });

    it('converts page from string to number', () => {
      const result = listQuerySchema.safeParse({ page: '2' });
      expect(result.success).to.equal(true);
      expect(result.data.page).to.equal(2);
    });

    it('rejects page zero', () => {
      const result = listQuerySchema.safeParse({ page: '0' });
      expect(result.success).to.equal(false);
    });

    it('rejects a limit greater than 50', () => {
      const result = listQuerySchema.safeParse({ limit: '51' });
      expect(result.success).to.equal(false);
    });

    it('accepts a limit of 50', () => {
      const result = listQuerySchema.safeParse({ limit: '50' });
      expect(result.success).to.equal(true);
      expect(result.data.limit).to.equal(50);
    });

    it('trims the search query', () => {
      const result = listQuerySchema.safeParse({ search: '  hello  ' });
      expect(result.success).to.equal(true);
      expect(result.data.search).to.equal('hello');
    });

    it('rejects a search query longer than 100 characters', () => {
      const result = listQuerySchema.safeParse({ search: 'a'.repeat(101) });
      expect(result.success).to.equal(false);
    });

    it('rejects a non-numeric page', () => {
      const result = listQuerySchema.safeParse({ page: 'abc' });
      expect(result.success).to.equal(false);
    });
  });
});