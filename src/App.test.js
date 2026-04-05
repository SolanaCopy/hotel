import { render, screen } from '@testing-library/react';
import App from './App';
import { WagmiProvider, createConfig, http } from 'wagmi';
import { bscTestnet } from 'wagmi/chains';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

const config = createConfig({
  chains: [bscTestnet],
  transports: {
    [bscTestnet.id]: http(),
  },
});

const queryClient = new QueryClient();

const Wrapper = ({ children }) => (
  <WagmiProvider config={config}>
    <QueryClientProvider client={queryClient}>
      {children}
    </QueryClientProvider>
  </WagmiProvider>
);

test('renders usdt hotel title', () => {
  render(<App />, { wrapper: Wrapper });
  const titleElement = screen.getByText(/USDT HOTEL/i);
  expect(titleElement).toBeInTheDocument();
});
