import { createMessageSchema } from './messages.schemas.js';

const valid = { name: 'Abebe', email: 'abebe@example.test', message: 'I have a project for you.' };

describe('createMessageSchema', () => {
  it('accepts a message without a phone number', () => {
    expect(createMessageSchema.safeParse(valid).success).toBe(true);
  });

  it('treats an empty phone as not provided', () => {
    const r = createMessageSchema.parse({ ...valid, phone: '  ' });
    expect(r.phone).toBeUndefined();
  });

  it.each(['+251 978 327 335', '(011) 555-1234', '0911000000'])('accepts phone %s', (phone) => {
    expect(createMessageSchema.safeParse({ ...valid, phone }).success).toBe(true);
  });

  it.each(['abc', '12', '+251 978 327 335 ext 9'])('rejects phone %s', (phone) => {
    expect(createMessageSchema.safeParse({ ...valid, phone }).success).toBe(false);
  });

  it('rejects bad emails and short messages', () => {
    expect(createMessageSchema.safeParse({ ...valid, email: 'not-an-email' }).success).toBe(false);
    expect(createMessageSchema.safeParse({ ...valid, message: 'hi' }).success).toBe(false);
  });
});
