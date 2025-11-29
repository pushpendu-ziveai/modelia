import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { GenerationHistory } from '../components/GenerationHistory';
import { Generation } from '../services/api';

describe('GenerationHistory Component', () => {
  const mockOnRestore = vi.fn();

  const mockGenerations: Generation[] = [
    {
      id: 1,
      imageUrl: '/uploads/test1.jpg',
      originalImageUrl: '/uploads/orig1.jpg',
      prompt: 'Test prompt 1',
      style: 'realistic',
      status: 'completed',
      createdAt: '2024-01-15T10:00:00Z',
    },
    {
      id: 2,
      imageUrl: '/uploads/test2.jpg',
      originalImageUrl: '/uploads/orig2.jpg',
      prompt: 'Test prompt 2',
      style: 'artistic',
      status: 'completed',
      createdAt: '2024-01-16T10:00:00Z',
    },
  ];

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders loading state', () => {
    render(<GenerationHistory generations={[]} onRestore={mockOnRestore} isLoading={true} />);

    expect(screen.getByText(/recent generations/i)).toBeInTheDocument();
  });

  it('renders empty state when no generations', () => {
    render(<GenerationHistory generations={[]} onRestore={mockOnRestore} isLoading={false} />);

    expect(screen.getByText(/no generations yet/i)).toBeInTheDocument();
  });

  it('renders generation list', () => {
    render(
      <GenerationHistory
        generations={mockGenerations}
        onRestore={mockOnRestore}
        isLoading={false}
      />
    );

    expect(screen.getByText('Test prompt 1')).toBeInTheDocument();
    expect(screen.getByText('Test prompt 2')).toBeInTheDocument();
    expect(screen.getByText(/realistic/i)).toBeInTheDocument();
    expect(screen.getByText(/artistic/i)).toBeInTheDocument();
  });

  it('calls onRestore when generation is clicked', async () => {
    const user = userEvent.setup();

    render(
      <GenerationHistory
        generations={mockGenerations}
        onRestore={mockOnRestore}
        isLoading={false}
      />
    );

    const firstGeneration = screen.getByRole('button', {
      name: /restore generation: test prompt 1/i,
    });
    await user.click(firstGeneration);

    expect(mockOnRestore).toHaveBeenCalledWith(mockGenerations[0]);
  });

  it('displays last 5 generations text', () => {
    render(
      <GenerationHistory
        generations={mockGenerations}
        onRestore={mockOnRestore}
        isLoading={false}
      />
    );

    expect(screen.getByText(/recent generations \(last 5\)/i)).toBeInTheDocument();
  });
});
