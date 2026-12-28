'use strict';

const { calculateSecurityScore } = require('./securityScorer');
const { validateUrl, isBlockedIp } = require('./urlValidator');

describe('calculateSecurityScore', () => {
  test('hibátlan oldal 100 pontot és A osztályzatot kap', () => {
    const result = calculateSecurityScore({
      statusCode: 200,
      responseTimeMs: 500,
      hasHttps: true,
      hasHsts: true,
      hasCsp: true,
      hasXFrame: true,
    });

    expect(result).toEqual({
      score: 100,
      grade: 'A',
      deductions: [],
    });
  });

  test('csak a HSTS hiánya 85 pontot és B osztályzatot eredményez', () => {
    const result = calculateSecurityScore({
      statusCode: 200,
      responseTimeMs: 500,
      hasHttps: true,
      hasHsts: false,
      hasCsp: true,
      hasXFrame: true,
    });

    expect(result.score).toBe(85);
    expect(result.grade).toBe('B');
  });

  test('HTTPS hiánya 40 pontot von le', () => {
    const result = calculateSecurityScore({
      statusCode: 200,
      responseTimeMs: 500,
      hasHttps: false,
      hasHsts: true,
      hasCsp: true,
      hasXFrame: true,
    });

    expect(result.score).toBe(60);
    expect(result.grade).toBe('C');
    expect(result.deductions).toContainEqual({
      reason: 'HTTPS hiánya',
      points: 40,
    });
  });

  test('a CSP, HSTS és X-Frame-Options hiánya összesen 50 pontot von le', () => {
    const result = calculateSecurityScore({
      statusCode: 200,
      responseTimeMs: 500,
      hasHttps: true,
      hasHsts: false,
      hasCsp: false,
      hasXFrame: false,
    });

    expect(result.score).toBe(50);
    expect(result.grade).toBe('D');
    expect(result.deductions).toEqual(
      expect.arrayContaining([
        { reason: 'Content-Security-Policy hiánya', points: 20 },
        { reason: 'Strict-Transport-Security hiánya', points: 15 },
        { reason: 'X-Frame-Options hiánya', points: 15 },
      ]),
    );
  });

  test('minden biztonsági elem hiánya F osztályzatot kap', () => {
    const result = calculateSecurityScore({
      statusCode: 200,
      responseTimeMs: 500,
      hasHttps: false,
      hasHsts: false,
      hasCsp: false,
      hasXFrame: false,
    });

    expect(result.score).toBe(10);
    expect(result.grade).toBe('F');
  });

  test('az 1000 ms feletti válaszidő 10 pontot von le', () => {
    const result = calculateSecurityScore({
      statusCode: 200,
      responseTimeMs: 1001,
      hasHttps: true,
      hasHsts: true,
      hasCsp: true,
      hasXFrame: true,
    });

    expect(result.score).toBe(90);
    expect(result.grade).toBe('A');
    expect(result.deductions).toContainEqual({
      reason: 'Lassú válaszidő (> 1000 ms)',
      points: 10,
    });
  });

  test('leállt vagy elérhetetlen szerver F osztályzatot kap', () => {
    expect(calculateSecurityScore({ statusCode: 0 }).grade).toBe('F');

    const result = calculateSecurityScore({ statusCode: 503 });
    expect(result).toEqual({
      score: 0,
      grade: 'F',
      deductions: [
        {
          reason: 'Az oldal nem elérhető (statusCode 0 vagy >= 500)',
          points: 100,
        },
      ],
    });
  });
});

describe('validateUrl', () => {
  test.each([
    'http://localhost',
    'http://localhost.',
    'http://api.localhost',
    'http://127.0.0.1',
    'http://10.0.0.1',
    'http://192.168.1.1',
    'http://172.16.0.1',
    'http://169.254.169.254/latest/meta-data',
    'http://[::1]/',
    'http://[fe80::1]/',
  ])('belső vagy helyi címet utasít el: %s', (url) => {
    expect(validateUrl(url)).toEqual({
      valid: false,
      reason: expect.any(String),
    });
  });

  test.each([
    'https://example.com',
    'http://8.8.8.8',
    'http://[2001:4860:4860::8888]/',
  ])('érvényes publikus URL-t elfogad: %s', (url) => {
    expect(validateUrl(url)).toEqual({ valid: true });
  });

  test.each(['file:///etc/passwd', 'ftp://example.com'])(
    'érvénytelen protokollt utasít el: %s',
    (url) => {
      expect(validateUrl(url)).toEqual({
        valid: false,
        reason: 'Csak http: és https: protokoll engedélyezett',
      });
    },
  );

  test('hibás típusú, üres, túl hosszú és rossz formátumú URL-t elutasít', () => {
    expect(validateUrl(null)).toEqual({
      valid: false,
      reason: 'Az URL szöveg kell legyen',
    });
    expect(validateUrl('   ')).toEqual({
      valid: false,
      reason: 'Az URL nem lehet üres',
    });
    expect(validateUrl(`https://example.com/${'a'.repeat(2050)}`)).toEqual({
      valid: false,
      reason: 'Az URL túl hosszú (max 2048 karakter)',
    });
    expect(validateUrl('nem-ervenyes-url')).toEqual({
      valid: false,
      reason: 'Érvénytelen URL formátum',
    });
  });
});

describe('isBlockedIp', () => {
  test.each([
    '0.0.0.0',
    '100.64.0.1',
    '169.254.169.254',
    '224.0.0.1',
    '240.0.0.1',
    '::',
    '::1',
    '::2',
    '::ffff:127.0.0.1',
    '64:ff9b::10.0.0.1',
    'fc00::1',
    'fe80::1',
    'ff02::1',
    'nem-ip',
    null,
  ])('tiltott vagy érvénytelen IP-t blokkol: %s', (ip) => {
    expect(isBlockedIp(ip)).toBe(true);
  });

  test.each([
    '8.8.8.8',
    '2001:4860:4860::8888',
    '2606:2800:0220:0001:0248:1893:25c8:1946',
    '::ffff:8.8.8.8',
    '64:ff9b::8.8.8.8',
  ])('publikus IP-t engedélyez: %s', (ip) => {
    expect(isBlockedIp(ip)).toBe(false);
  });
});