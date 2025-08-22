import { render, screen } from "@testing-library/react";
import { test, describe, expect } from "vitest";
import { type Post } from "../hooks/usePosts";
import List from "../components/List";

const mockPosts: Post[] = [
  {
    id: "1",
    title: "Test post 1",
    likes: 0,
  },
  {
    id: "2",
    title: "Test post 2",
    likes: 5,
  },
];

const mockOnLike = vi.fn();
const mockOnDelete = vi.fn();

describe("List component", () => {
  test("renders correct number of articles", () => {
    render(
      <List onDelete={mockOnDelete} onLike={mockOnLike} posts={mockPosts} />
    );

    const articles = screen.getAllByRole("article");
    expect(articles).toHaveLength(2);
  });

  test("render empty list when no post is provided", () => {
    render(<List onDelete={mockOnDelete} onLike={mockOnLike} posts={[]} />);

    const articles = screen.queryAllByRole("article");
    expect(articles).toHaveLength(0);
  });
});
