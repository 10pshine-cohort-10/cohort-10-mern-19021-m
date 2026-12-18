import { TextEncoder, TextDecoder } from 'node:util';
import '@testing-library/jest-dom';

Object.assign(globalThis, { TextEncoder, TextDecoder });

const emptyRect = {
    x: 0,
    y: 0,
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    width: 0,
    height: 0,
};

const emptyRectList = () => [];

Range.prototype.getBoundingClientRect = () => emptyRect;
Range.prototype.getClientRects = emptyRectList;
Element.prototype.getClientRects = emptyRectList;
document.elementFromPoint = () => null;