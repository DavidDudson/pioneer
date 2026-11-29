import type { Preview } from '@analogjs/storybook-angular';
import { storybookPreview } from '@pioneer/frontier/storybook';

import { provideCharacterUiI18nTesting } from '../src/lib/testing/provide-character-ui-testing';

import './preview.css';

const preview: Preview = { ...storybookPreview(provideCharacterUiI18nTesting()) };

export default preview;
