import { act, fireEvent, render, screen } from '@testing-library/react';
import { ChatBot } from '../ChatBot';

type FakeRecognition = {
    onresult: ((event: { results: { transcript: string }[][] }) => void) | null;
    start: jest.Mock;
    stop: jest.Mock;
};

describe('ChatBot dictation', () => {
    let recognition: FakeRecognition;

    beforeEach(() => {
        window.HTMLElement.prototype.scrollIntoView = jest.fn();
        class Recognition {
            onresult: FakeRecognition['onresult'] = null;
            start = jest.fn();
            stop = jest.fn();
            constructor() {
                recognition = this as unknown as FakeRecognition;
            }
        }
        Object.defineProperty(window, 'SpeechRecognition', {
            value: Recognition,
            configurable: true,
            writable: true,
        });
    });

    afterEach(() => {
        delete (window as unknown as Record<string, unknown>).SpeechRecognition;
    });

    const speak = (...transcripts: string[]) =>
        act(() => {
            recognition.onresult?.({ results: transcripts.map((transcript) => [{ transcript }]) });
        });

    it('replaces interim text with the final transcript instead of appending to it', () => {
        render(<ChatBot />);
        act(() => {
            window.dispatchEvent(new Event('open-chat'));
        });
        const composer = document.getElementById('chat-composer') as HTMLTextAreaElement;
        fireEvent.change(composer, { target: { value: 'Hello' } });

        fireEvent.click(screen.getByRole('button', { name: 'Start dictation' }));
        speak('how');
        speak('how are');
        speak('how are you');

        expect(composer.value).toBe('Hello how are you');
    });

    it('does not overwrite edits made after stopping dictation with a late result', () => {
        render(<ChatBot />);
        act(() => {
            window.dispatchEvent(new Event('open-chat'));
        });
        const composer = document.getElementById('chat-composer') as HTMLTextAreaElement;

        fireEvent.click(screen.getByRole('button', { name: 'Start dictation' }));
        speak('hello there');
        expect(composer.value).toBe('hello there');

        fireEvent.click(screen.getByRole('button', { name: 'Stop dictation' }));
        fireEvent.change(composer, { target: { value: 'hello there, edited by hand' } });
        speak('hello there friend');

        expect(composer.value).toBe('hello there, edited by hand');
    });
});
