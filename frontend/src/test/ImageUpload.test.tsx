import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ImageUpload } from '../components/ImageUpload';

describe('ImageUpload Component', () => {
  const mockOnImageChange = vi.fn();
  const mockOnClear = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders upload area when no preview', () => {
    render(<ImageUpload onImageChange={mockOnImageChange} preview={null} onClear={mockOnClear} />);

    expect(screen.getByText(/click to upload/i)).toBeInTheDocument();
    expect(screen.getByText(/png or jpeg/i)).toBeInTheDocument();
  });

  it('renders preview image when provided', () => {
    const previewUrl = 'data:image/png;base64,test';

    render(
      <ImageUpload onImageChange={mockOnImageChange} preview={previewUrl} onClear={mockOnClear} />
    );

    const image = screen.getByAltText(/preview/i);
    expect(image).toBeInTheDocument();
    expect(image).toHaveAttribute('src', previewUrl);
  });

  it('calls onClear when remove button is clicked', async () => {
    const user = userEvent.setup();
    const previewUrl = 'data:image/png;base64,test';

    render(
      <ImageUpload onImageChange={mockOnImageChange} preview={previewUrl} onClear={mockOnClear} />
    );

    const removeButton = screen.getByRole('button', { name: /remove image/i });
    await user.click(removeButton);

    expect(mockOnClear).toHaveBeenCalledTimes(1);
  });

  it('displays error message when provided', () => {
    const errorMessage = 'File too large';

    render(
      <ImageUpload
        onImageChange={mockOnImageChange}
        preview={null}
        onClear={mockOnClear}
        error={errorMessage}
      />
    );

    expect(screen.getByText(errorMessage)).toBeInTheDocument();
  });

  it('disables upload when disabled prop is true', () => {
    render(
      <ImageUpload
        onImageChange={mockOnImageChange}
        preview={null}
        onClear={mockOnClear}
        disabled={true}
      />
    );

    const input = screen.getByLabelText(/upload image file/i);
    expect(input).toBeDisabled();
  });
});
