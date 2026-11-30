import { screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { renderWithProviders } from '../../test/renderWithProviders';
import { ContentList } from './ContentList';

describe('ContentList', () => {
  it('lists blogs under their categories', async () => {
    renderWithProviders(
      <ContentList
        categories={[
          { id: 'c1', name: 'Tech' },
          { id: 'c2', name: 'News' },
        ]}
        blogs={[
          { id: 'b1', name: 'GitHub', categoryId: 'c1', link: '', rss: '', icon: null, refreshedAt: null },
          { id: 'b2', name: 'BBC', categoryId: 'c2', link: '', rss: '', icon: null, refreshedAt: null },
        ]}
      />,
      { route: '/blog/b1' },
    );

    const tech = (await screen.findByRole('link', { name: 'Tech' })).closest('.list-group') as HTMLElement;
    expect(within(tech).getByRole('link', { name: 'GitHub' })).toHaveClass('active');
    expect(within(tech).queryByRole('link', { name: 'BBC' })).not.toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'All articles' })).not.toHaveClass('active');
  });
});
