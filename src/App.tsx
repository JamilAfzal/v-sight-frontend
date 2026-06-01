/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import AppRouter from './router/AppRouter';

/**
 * App
 *
 * Root component. All routing logic lives in AppRouter.
 * AuthProvider wraps everything in main.tsx.
 */
export default function App() {
  return <AppRouter />;
}
