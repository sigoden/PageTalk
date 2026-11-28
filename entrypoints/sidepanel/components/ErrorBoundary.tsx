import { Component, type ErrorInfo, type ReactNode } from 'react';
import { getLanguage, translate } from '../../../lib/i18n';
import { AlertIcon } from './icons';
import { primaryButtonClass } from '../lib/ui';

type Props = {
  children: ReactNode;
};

type State = {
  error: Error | null;
};

export default class ErrorBoundary extends Component<Props, State> {
  state: State = { error: null };

  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error('PageTalk render error', error, info);
  }

  render(): ReactNode {
    if (this.state.error) {
      const language = getLanguage();
      return (
        <div className="flex h-full flex-col items-center justify-center gap-3 bg-white px-6 text-center dark:bg-zinc-950">
          <AlertIcon className="h-8 w-8 text-amber-500" />
          <h1 className="text-sm font-semibold text-zinc-800 dark:text-zinc-200">
            {translate(language, 'error.title')}
          </h1>
          <p className="max-w-xs text-xs break-words text-zinc-500">
            {this.state.error.message}
          </p>
          <button
            type="button"
            className={primaryButtonClass}
            onClick={() => window.location.reload()}
          >
            {translate(language, 'error.reload')}
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}
