/**
 * Phase 2 launch test.
 *
 * Verifies that the themed shell renders and that the JARVIS identity is
 * present. Later phases add screen and service tests.
 */

import React from 'react';
import ReactTestRenderer from 'react-test-renderer';
import App from '../App';

jest.mock(
  'react-native-safe-area-context',
  () => require('react-native-safe-area-context/jest/mock').default,
);

test('renders the JARVIS launch shell', async () => {
  let renderer: ReactTestRenderer.ReactTestRenderer | undefined;

  await ReactTestRenderer.act(() => {
    renderer = ReactTestRenderer.create(<App />);
  });

  const output = JSON.stringify(renderer?.toJSON());
  expect(output).toContain('JARVIS');
  expect(output).toContain('APPLICATION SHELL ONLINE');
  expect(output).toContain('Not connected');
});
