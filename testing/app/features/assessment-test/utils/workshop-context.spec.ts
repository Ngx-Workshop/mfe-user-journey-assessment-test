import { workshopReturn } from '../../../../../src/app/features/assessment-test/utils/workshop-context';
describe('Workshop return destination', () => {
  it('rejects external and unrelated routes', () => {
    for (const value of [
      'https://example.com',
      '//example.com',
      '/workshops/overview/other',
      '/workshops/overview#redirect',
      '/coding-labs/hello-world',
    ])
      expect(workshopReturn(value)).toBeNull();
  });
  it('preserves only the encoded section ID on a library return', () => {
    expect(workshopReturn('/workshops/overview?subject=go%2Fone&unexpected=true'))
      .toBe('/workshops/overview?subject=go%2Fone');
    expect(workshopReturn('/workshops/overview?subject=')).toBe('/workshops/overview');
  });
  it('retains only workshop and lesson selection', () => {
    expect(
      workshopReturn(
        '/workshops/overview?workshop=w%2F1&page=p2&subject=go&unexpected=true'
      )
    ).toBe('/workshops/overview?workshop=w%2F1&page=p2');
  });
});
