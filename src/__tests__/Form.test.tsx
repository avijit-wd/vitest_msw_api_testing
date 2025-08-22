import { render, screen } from "@testing-library/react";
import userEvent, { type UserEvent } from "@testing-library/user-event";
import { test, describe, expect } from "vitest";
import Form from "../components/Form";

export const getFormElements = () => {
  return {
    titleInput: screen.getByRole("textbox", { name: /title/i }),
    submitButton: screen.getByRole("button", { name: /add post/i }),
  };
};

describe("Form component", () => {
  const mockOnSubmit = vi.fn();
  let user: UserEvent;

  beforeEach(() => {
    user = userEvent.setup();
    mockOnSubmit.mockClear();
    render(<Form onSubmit={mockOnSubmit} />);
  });

  test("renders form elements", () => {
    const { titleInput, submitButton } = getFormElements();

    expect(titleInput).toHaveValue("");
    expect(submitButton).toBeInTheDocument();
  });

  test("updates input value on change", async () => {
    const { titleInput } = getFormElements();

    await user.type(titleInput, "Test title");
    expect(titleInput).toHaveValue("Test title");
  });

  test("requires title input before submission", async () => {
    const { submitButton } = getFormElements();

    await user.click(submitButton);
    expect(mockOnSubmit).not.toHaveBeenCalled();
  });

  test("submits the form with correct data", async () => {
    const { titleInput, submitButton } = getFormElements();

    await user.type(titleInput, "Test Post");
    await user.click(submitButton);
    expect(mockOnSubmit).toHaveBeenCalledWith({
      title: "Test Post",
      likes: 0,
    });
  });

  test("clears input after submission", async () => {
    const { titleInput, submitButton } = getFormElements();

    await user.type(titleInput, "Test Post");
    await user.click(submitButton);
    expect(titleInput).toHaveValue("");
  });
});
