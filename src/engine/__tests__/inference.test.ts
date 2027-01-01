import { describe, expect, it } from 'vitest';
import { inferValueType } from '../inference';
import { resolveSemanticAlias } from '../aliases';

describe('Value type inference', () => {
  it('detects hex, rgb, rgba, hsl, hsla colors with format tags', () => {
    expect(inferValueType('#36D1DC')).toMatchObject({ type: 'color', colorFormat: 'hex' });
    expect(inferValueType('#0d0d0d')).toMatchObject({ type: 'color', colorFormat: 'hex' });
    expect(inferValueType('rgb(96, 62, 207)')).toMatchObject({ type: 'color', colorFormat: 'rgb' });
    expect(inferValueType('rgba(13, 13, 13, 0.5)')).toMatchObject({
      type: 'color',
      colorFormat: 'rgba',
    });
    expect(inferValueType('rgba(0,0,0,.5)')).toMatchObject({ type: 'color', colorFormat: 'rgba' });
    expect(inferValueType('hsl(240, 80%, 60%)')).toMatchObject({
      type: 'color',
      colorFormat: 'hsl',
    });
  });

  it('detects url() images, data URIs, and gradients', () => {
    expect(inferValueType("url('https://i.vgy.me/EHVyhc.jpg')")).toMatchObject({
      type: 'image',
      imageUrl: 'https://i.vgy.me/EHVyhc.jpg',
      imageQuoteStyle: 'single',
      isDataUri: false,
    });
    expect(inferValueType('url("data:image/webp;base64,AAA")')).toMatchObject({
      type: 'image',
      isDataUri: true,
    });
    expect(inferValueType('linear-gradient(135deg, #36D1DC, #5B86E5)')).toMatchObject({
      type: 'gradient',
    });
  });

  it('detects lengths and leading-dot opacity decimals', () => {
    expect(inferValueType('0px')).toMatchObject({ type: 'length', number: 0, unit: 'px' });
    expect(inferValueType('100px')).toMatchObject({ type: 'length', number: 100, unit: 'px' });
    expect(inferValueType('.5')).toMatchObject({ type: 'opacity', number: 0.5, leadingDot: true });
    expect(inferValueType('.65')).toMatchObject({ type: 'opacity', number: 0.65, leadingDot: true });
    expect(inferValueType('0', '--backgroundOpacity')).toMatchObject({
      type: 'opacity',
      number: 0,
    });
  });

  it('handles case-insensitive CSS keywords and font stacks', () => {
    expect(inferValueType('Cover')).toMatchObject({
      type: 'keyword',
      keyword: 'cover',
      keywordCategory: 'background-size',
      raw: 'Cover',
    });
    expect(inferValueType('100% 100%')).toMatchObject({
      type: 'keyword',
      keyword: '100% 100%',
      keywordCategory: 'background-size',
    });
    expect(inferValueType('center')).toMatchObject({
      type: 'keyword',
      keyword: 'center',
      keywordCategory: 'background-position',
    });
    expect(inferValueType('no-repeat')).toMatchObject({
      type: 'keyword',
      keyword: 'no-repeat',
      keywordCategory: 'background-repeat',
    });
    expect(inferValueType("'Quicksand', monospace")).toMatchObject({
      type: 'font',
      primaryFont: 'Quicksand',
      fontFallbacks: ['monospace'],
    });
  });

  it('resolves Neutron community variable aliases', () => {
    expect(resolveSemanticAlias('--themeColor1')?.slot).toBe('accent.primary');
    expect(resolveSemanticAlias('--backgroundSize')?.slot).toBe('bg.size');
    expect(resolveSemanticAlias('--homeImageSize')?.slot).toBe('home.size');
    expect(resolveSemanticAlias('--backgroundCode')?.slot).toBe('code.background');
  });
});
