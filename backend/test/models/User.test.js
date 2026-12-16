const { expect } = require('chai');
const User = require('../../models/User');

describe('User model', () => {
  const validData = {
    name: 'Abdul Maalik',
    email: 'maalik@example.com',
    password: 'hashed-password',
  };

  it('is valid with a name, email and password', async () => {
    const user = new User(validData);
    expect(await user.validate()).to.equal(undefined);
  });

  it('requires a name', async () => {
    const user = new User({
      email: validData.email,
      password: validData.password,
    });
    const error = await user.validate().catch((err) => err);

    expect(error.errors).to.have.property('name');
  });

  it('requires an email', async () => {
    const user = new User({
      name: validData.name,
      password: validData.password,
    });
    const error = await user.validate().catch((err) => err);

    expect(error.errors).to.have.property('email');
  });

  it('requires a password', async () => {
    const user = new User({
      name: validData.name,
      email: validData.email,
    });
    const error = await user.validate().catch((err) => err);

    expect(error.errors).to.have.property('password');
  });

  it('trims whitespace and lowercases the email', async () => {
    const user = new User({
      ...validData,
      email: '  A@B.COM ',
    });

    expect(user.email).to.equal('a@b.com');
    expect(await user.validate()).to.equal(undefined);
  });

  it('trims whitespace around the name', async () => {
    const user = new User({
      ...validData,
      name: '  Maalik  ',
    });

    expect(user.name).to.equal('Maalik');
    expect(await user.validate()).to.equal(undefined);
  });

  it('rejects a name containing only whitespace', async () => {
    const user = new User({
      ...validData,
      name: '   ',
    });
    const error = await user.validate().catch((err) => err);

    expect(error.errors).to.have.property('name');
  });

  it('rejects an email containing only whitespace', async () => {
    const user = new User({
      ...validData,
      email: '   ',
    });
    const error = await user.validate().catch((err) => err);

    expect(error.errors).to.have.property('email');
  });
});
