import React from 'react';
import ReactTestRenderer, { act } from 'react-test-renderer';
import App from '../App';

jest.mock(
  'react-native-safe-area-context',
  () => require('react-native-safe-area-context/jest/mock').default,
);

type Renderer = ReactTestRenderer.ReactTestRenderer;

function findByLabel(renderer: Renderer, label: string) {
  return renderer.root.findByProps({ accessibilityLabel: label });
}

async function press(renderer: Renderer, label: string) {
  await act(async () => {
    await findByLabel(renderer, label).props.onPress();
  });
}

function textOf(node: unknown): string {
  if (node === null || node === undefined || typeof node === 'boolean') {
    return '';
  }
  if (typeof node === 'string' || typeof node === 'number') {
    return String(node);
  }
  if (Array.isArray(node)) {
    return node.map(textOf).join(' ');
  }
  if (typeof node === 'object' && 'children' in node) {
    return textOf((node as { children?: unknown }).children);
  }
  return '';
}

function renderedText(renderer: Renderer): string {
  return textOf(renderer.toJSON());
}

async function renderApp(): Promise<Renderer> {
  let renderer: Renderer | undefined;

  await act(() => {
    renderer = ReactTestRenderer.create(<App />);
  });

  if (!renderer) {
    throw new Error('App did not render');
  }

  return renderer;
}

describe('JARVIS Phase 4 interface', () => {
  let renderer: Renderer;

  afterEach(async () => {
    if (renderer) {
      await act(() => {
        renderer.unmount();
      });
    }
  });

  test('renders the home shell with honest subsystem status', async () => {
    renderer = await renderApp();
    const output = renderedText(renderer);

    expect(output).toContain('JARVIS');
    expect(output).toContain('SYSTEM STATUS');
    expect(output).toContain('Local inference');
    expect(output).toContain('Not connected');
    expect(output).toContain('Cloud uploads');
    expect(output).toContain('Disabled');
    expect(output).toContain('PHASE 4 OF 13');
  });

  test('navigates across every tab', async () => {
    renderer = await renderApp();

    await press(renderer, 'Chat tab');
    expect(renderedText(renderer)).toContain('Conversation');

    await press(renderer, 'Models tab');
    expect(renderedText(renderer)).toContain('Local models');

    await press(renderer, 'Settings tab');
    expect(renderedText(renderer)).toContain('APPEARANCE');

    await press(renderer, 'Home tab');
    expect(renderedText(renderer)).toContain('SYSTEM STATUS');
  });

  test('keeps a local transcript and adds an honest system notice', async () => {
    renderer = await renderApp();

    await press(renderer, 'Chat tab');

    await act(() => {
      findByLabel(renderer, 'Message input').props.onChangeText('Hello JARVIS');
    });

    await press(renderer, 'Send message');

    const output = renderedText(renderer);
    expect(output).toContain('Hello JARVIS');
    expect(output).toContain('SYSTEM');
    expect(output).toContain('Local inference is not connected');
  });

  test('selects a model profile without pretending it is installed', async () => {
    renderer = await renderApp();

    await press(renderer, 'Models tab');
    await press(renderer, 'Select Qwen2.5 3B Instruct');

    const output = renderedText(renderer);
    expect(output).toContain('Selected profile');
    expect(output).toContain('NOT INSTALLED');
    expect(output).toContain('Not checked');
  });

  test('reports the engine as unavailable without crashing', async () => {
    renderer = await renderApp();

    await press(renderer, 'Settings tab');
    await press(renderer, 'Check engine');

    expect(renderedText(renderer)).toContain('Native engine unavailable');
  });

  test('switches theme preference and shows the selected state', async () => {
    renderer = await renderApp();

    await press(renderer, 'Settings tab');
    await press(renderer, 'Theme Dark');

    expect(
      findByLabel(renderer, 'Theme Dark').props.accessibilityState.checked,
    ).toBe(true);
    expect(
      findByLabel(renderer, 'Theme Follow system').props.accessibilityState
        .checked,
    ).toBe(false);
  });

  test('opens and closes About and Privacy', async () => {
    renderer = await renderApp();

    await press(renderer, 'Settings tab');

    await press(renderer, 'Open About JARVIS');
    expect(renderedText(renderer)).toContain('DESIGN PRINCIPLES');
    await press(renderer, 'Go back');

    await press(renderer, 'Open Privacy');
    expect(renderedText(renderer)).toContain('DATA CONTROLS');
    await press(renderer, 'Go back');

    expect(renderedText(renderer)).toContain('APPEARANCE');
  });
});
