import { fireEvent, renderHook } from '@testing-library/react';
import { useKeyboardShortcut } from '../hooks';

describe('useKeyboardShortcut', () => {
    it('fires for a key pressed outside of form fields', () => {
        const callback = jest.fn();
        renderHook(() => useKeyboardShortcut('h', callback));

        fireEvent.keyDown(document.body, { key: 'h' });

        expect(callback).toHaveBeenCalledTimes(1);
    });

    it('ignores the key while the user types in an input or textarea, and does not swallow it', () => {
        const callback = jest.fn();
        renderHook(() => useKeyboardShortcut('h', callback));
        const input = document.body.appendChild(document.createElement('input'));
        const textarea = document.body.appendChild(document.createElement('textarea'));

        const typedInInput = fireEvent.keyDown(input, { key: 'h' });
        const typedInTextarea = fireEvent.keyDown(textarea, { key: 'H' });

        expect(callback).not.toHaveBeenCalled();
        // fireEvent returns false when preventDefault() was called (the character would be lost).
        expect(typedInInput).toBe(true);
        expect(typedInTextarea).toBe(true);
        input.remove();
        textarea.remove();
    });
});
