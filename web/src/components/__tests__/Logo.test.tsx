import { render, screen } from '@testing-library/react';
import { Logo } from '@/components/Logo';

describe('Logo', () => {
  it('renderiza la marca', () => {
    render(<Logo />);
    expect(screen.getByTestId('logo')).toHaveTextContent('Marketplace RFE');
  });
});
