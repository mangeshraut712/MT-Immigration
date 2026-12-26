import { act, fireEvent, render, waitFor } from '@testing-library/react';
import { ChatBot } from '../ChatBot';
import { CHAT_MESSAGE_MAX_LENGTH } from '@/server/schemas/chat';

function openComposer() {
    act(() => {
        window.dispatchEvent(new Event('open-chat'));
    });
    const composer = document.getElementById('chat-composer') as HTMLTextAreaElement | null;
    if (!composer) throw new Error('composer not rendered');
    return composer;
}

describe('ChatBot composer', () => {
    beforeAll(() => {
        window.HTMLElement.prototype.scrollIntoView = jest.fn();
    });

    it('keeps the draft and dialog while an input method handles Enter or Escape', () => {
        render(<ChatBot />);
        const composer = openComposer();
        fireEvent.change(composer, { target: { value: '東京' } });
        expect(fireEvent.keyDown(composer, { key: 'Enter', isComposing: true })).toBe(true);
        expect(composer.value).toBe('東京');
        expect(fireEvent.keyDown(composer, { key: 'Escape', isComposing: true })).toBe(true);
        expect(document.getElementById('chat-composer')).toBe(composer);
        expect(fireEvent.keyDown(composer, { key: 'Enter', keyCode: 229 })).toBe(true);
        expect(fireEvent.keyDown(composer, { key: 'Enter', shiftKey: true })).toBe(true);
    });

    it('accepts a draft up to the advertised message limit', () => {
        render(<ChatBot />);
        const composer = openComposer();

        // jsdom does not enforce maxLength on programmatic changes, as a paste would be capped by the browser
        const draft = 'a'.repeat(2500);
        fireEvent.change(composer, { target: { value: draft } });

        expect(composer.value).toHaveLength(2500);
    });

    it('never keeps more than the message limit', () => {
        render(<ChatBot />);
        const composer = openComposer();

        fireEvent.change(composer, { target: { value: 'a'.repeat(CHAT_MESSAGE_MAX_LENGTH + 500) } });

        expect(composer.value).toHaveLength(CHAT_MESSAGE_MAX_LENGTH);
    });
});

it('shows retry guidance for a rate-limited chat request', async () => {
    const previousFetch = global.fetch;
    global.fetch = jest.fn().mockResolvedValue({
        ok: false,
        status: 429,
        headers: { get: () => '45' },
        json: async () => ({ error: 'Please slow down.' }),
    });
    try {
        const view = render(<ChatBot />);
        const composer = openComposer();
        fireEvent.change(composer, { target: { value: 'How do I book a consultation?' } });
        fireEvent.keyDown(composer, { key: 'Enter' });
        // A fast response can render the status before the dialog finishes fading in.
        await waitFor(() => {
            expect(view.getByText(/Please slow down.*45 seconds/)).toBeVisible();
        });
    } finally {
        global.fetch = previousFetch;
    }
});
