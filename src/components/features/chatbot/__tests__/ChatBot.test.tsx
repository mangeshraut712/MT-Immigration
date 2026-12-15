import { act, fireEvent, render } from '@testing-library/react';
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
