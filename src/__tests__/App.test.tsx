import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { test, describe, expect } from "vitest";
import { getFormElements } from "./Form.test";
import {
  createErrorHandler,
  deleteErrorHandler,
  getErrorHandler,
  posts,
  updateErrorHandler,
} from "../mocks/handlers";
import server from "../mocks/server";
import App from "../App";

describe("App component", () => {
  test("renders app component", () => {
    render(<App />);
    expect(screen.getByText(/post manager/i)).toBeInTheDocument();
  });

  test("fetches posts on mount", async () => {
    render(<App />);
    expect(await screen.findByText(/first post/i)).toBeInTheDocument();
    expect(await screen.findByText(/second post/i)).toBeInTheDocument();
  });

  test("creates a new post", async () => {
    const user = userEvent.setup();
    render(<App />);
    const { titleInput, submitButton } = getFormElements();

    await user.type(titleInput, "New Post");
    await user.click(submitButton);

    expect(await screen.findByText("New Post")).toBeInTheDocument();
  });

  test("updates a new post", async () => {
    const user = userEvent.setup();
    render(<App />);

    const likeButton = await screen.findByRole("button", {
      name: `👍 ${posts[0].likes}`,
    });

    await user.click(likeButton);
    expect(
      await screen.findByRole("button", { name: `👍 ${posts[0].likes}` })
    ).toBeInTheDocument();
  });

  test("delete a new post", async () => {
    const user = userEvent.setup();
    render(<App />);
    const initialPosts = await screen.findAllByRole("article");
    expect(initialPosts).toHaveLength(3);
    const lastPost = initialPosts[2];

    const deleteButton = within(lastPost).getByRole("button", {
      name: /delete/i,
    });

    await user.click(deleteButton);
    const postsAfterDelete = await screen.findAllByRole("article");
    expect(postsAfterDelete).toHaveLength(2);
  });

  test("shows error message when fetching posts fails", async () => {
    server.use(...getErrorHandler);
    render(<App />);
    expect(
      await screen.findByText(/failed to fetch posts/i)
    ).toBeInTheDocument();
  });

  test("shows error message when creating a post fails", async () => {
    const user = userEvent.setup();
    server.use(...createErrorHandler);

    render(<App />);
    const { titleInput, submitButton } = getFormElements();
    await user.type(titleInput, "New Post");
    await user.click(submitButton);

    expect(
      await screen.findByText(/failed to create a post/i)
    ).toBeInTheDocument();
  });

  test("shows error message when updating a post fails", async () => {
    const user = userEvent.setup();
    server.use(...updateErrorHandler);

    render(<App />);

    const likeButton = await screen.findByRole("button", {
      name: `👍 ${posts[0].likes}`,
    });

    await user.click(likeButton);

    expect(await screen.findByText(/failed to like post/i));
  });

  test("shows error message when deleting a post fails", async () => {
    const user = userEvent.setup();
    server.use(...deleteErrorHandler);

    render(<App />);

    const likeButton = await screen.findByRole("button", {
      name: `👍 ${posts[0].likes}`,
    });

    await user.click(likeButton);

    const initialPosts = await screen.findAllByRole("article");

    const lastPost = initialPosts[0];

    const deleteButton = within(lastPost).getByRole("button", {
      name: /delete/i,
    });

    await user.click(deleteButton);

    expect(await screen.findByText(/failed to delete post/i));
  });
});
