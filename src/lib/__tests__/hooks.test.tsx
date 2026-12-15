import { fireEvent, render, renderHook, screen } from '@testing-library/react';
import { useKeyboardShortcut } from '../hooks';

function Harness({ onShortcut }: { onShortcut: () => void }) {
    useKeyboardShortcut('r', onShortcut);
    useKeyboardShortcut('k', onShortcut, { ctrl: true });
    return (
        <div>
            <textarea aria-label="message" />
            <input aria-label="name" />
            <button>page</button>
        </div>
    );
}

describe('useKeyboardShortcut', () => {
    it('fires for a plain key pressed on the page', () => {
        const onShortcut = jest.fn();
        render(<Harness onShortcut={onShortcut} />);

        fireEvent.keyDown(screen.getByRole('button', { name: 'page' }), { key: 'r' });

        expect(onShortcut).toHaveBeenCalledTimes(1);
    });

    it.each(['message', 'name'])('does not fire or swallow the key while typing in %s', (label) => {
        const onShortcut = jest.fn();
        render(<Harness onShortcut={onShortcut} />);

        const notPrevented = fireEvent.keyDown(screen.getByLabelText(label), { key: 'r' });

        expect(onShortcut).not.toHaveBeenCalled();
        expect(notPrevented).toBe(true);
    });

    it('still fires a ctrl shortcut from inside a text field', () => {
        const onShortcut = jest.fn();
        render(<Harness onShortcut={onShortcut} />);

        fireEvent.keyDown(screen.getByLabelText('message'), { key: 'k', ctrlKey: true });

        expect(onShortcut).toHaveBeenCalledTimes(1);
    });
});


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
