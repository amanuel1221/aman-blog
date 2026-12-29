import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { describe, it, expect, vi, beforeEach } from "vitest";
import AdminEditPost from "../../admin/pages/AdminEditPost";
import * as postApi from "../../api/postApi";

vi.mock("../../api/postApi", () => ({
  getPostById: vi.fn(),
  updatePost: vi.fn(),
}));

vi.mock("../../admin/components/MarkdownEditor", () => ({
  default: ({ value = "", onChange }) => (
    <textarea
      data-testid="markdown-editor-input"
      aria-label="Post content"
      value={value}
      onChange={(event) => onChange(event.target.value)}
    />
  ),
}));

const mockNavigate = vi.fn();

vi.mock("react-router-dom", async () => {
  const actual = await vi.importActual("react-router-dom");

  return {
    ...actual,
    useNavigate: () => mockNavigate,
  };
});

const mockPost = {
  title: "Exploring React Architecture",
  excerpt: "A neat breakdown summary structural review.",
  category: "Development",
  tags: ["react", "frontend"],
  content:
    "This is a long body context block that easily satisfies the component layout character requirement minimum of at least one hundred and fifty string characters long to run smoothly.",
  coverImage: {
    url: "https://example.com/cover.jpg",
  },
};

const renderWithRouter = () =>
  render(
    <MemoryRouter initialEntries={["/admin/posts/edit/mock-id-123"]}>
      <Routes>
        <Route
          path="/admin/posts/edit/:id"
          element={<AdminEditPost />}
        />
      </Routes>
    </MemoryRouter>
  );

describe("AdminEditPost Page Component", () => {
  beforeEach(() => {
    vi.clearAllMocks();

    postApi.getPostById.mockResolvedValue({
      data: {
        post: mockPost,
      },
    });
  });

  it("shows the loading state while fetching post details", async () => {
    postApi.getPostById.mockReturnValueOnce(
      new Promise(() => {})
    );

    renderWithRouter();

    expect(screen.getByTestId("loading-state")).toBeInTheDocument();
    expect(
      screen.getByText(/loading post details/i)
    ).toBeInTheDocument();
  });

  it("populates the form with the existing post data", async () => {
    renderWithRouter();

    await waitFor(() => {
      expect(
        screen.queryByTestId("loading-state")
      ).not.toBeInTheDocument();
    });

    expect(screen.getByTestId("input-title")).toHaveValue(
      mockPost.title
    );
    expect(screen.getByTestId("input-category")).toHaveValue(
      mockPost.category
    );
    expect(screen.getByTestId("input-excerpt")).toHaveValue(
      mockPost.excerpt
    );
    expect(screen.getByTestId("input-tags")).toHaveValue(
      "react, frontend"
    );

    const contentInput = await screen.findByTestId(
      "markdown-editor-input"
    );

    expect(contentInput).toHaveTextContent(mockPost.content);

    expect(screen.getByTestId("image-preview")).toHaveAttribute(
      "src",
      mockPost.coverImage.url
    );
  });

  it("displays validation errors for required fields", async () => {
    const user = userEvent.setup();

    renderWithRouter();

    await screen.findByTestId("admin-edit-post-form");

    const titleInput = screen.getByTestId("input-title");
    const contentInput = await screen.findByTestId(
      "markdown-editor-input"
    );

    await user.clear(titleInput);
    await user.clear(contentInput);
    await user.click(screen.getByTestId("btn-submit"));

    expect(screen.getByTestId("error-title")).toHaveTextContent(
      "Title is required"
    );
    expect(screen.getByTestId("error-content")).toHaveTextContent(
      "Content is required"
    );
    expect(postApi.updatePost).not.toHaveBeenCalled();
  });

  it("enforces the minimum content length requirement", async () => {
    const user = userEvent.setup();

    renderWithRouter();

    await screen.findByTestId("admin-edit-post-form");

    const contentInput = await screen.findByTestId(
      "markdown-editor-input"
    );

    await user.clear(contentInput);
    await user.type(contentInput, "Short snippet");
    await user.click(screen.getByTestId("btn-submit"));

    expect(screen.getByTestId("error-content")).toHaveTextContent(
      /content must be at least 150 characters/i
    );
    expect(postApi.updatePost).not.toHaveBeenCalled();
  });

  it("updates the image preview when a new cover image is selected", async () => {
    const user = userEvent.setup();

    global.URL.createObjectURL = vi.fn(
      () => "mock-blob-preview-url"
    );

    renderWithRouter();

    await screen.findByTestId("admin-edit-post-form");

    const file = new File(
      ["dummy content"],
      "test-cover.png",
      { type: "image/png" }
    );

    const fileInput = screen.getByTestId("input-file");

    await user.upload(fileInput, file);

    expect(fileInput.files[0]).toBe(file);
    expect(fileInput.files).toHaveLength(1);

    expect(screen.getByTestId("image-preview")).toHaveAttribute(
      "src",
      "mock-blob-preview-url"
    );
  });

  it("displays a server error when the update request fails", async () => {
    const user = userEvent.setup();

    postApi.updatePost.mockRejectedValueOnce({
      response: {
        data: {
          message: "Database constraint breach detected.",
        },
      },
    });

    renderWithRouter();

    await screen.findByTestId("admin-edit-post-form");

    await user.click(screen.getByTestId("btn-submit"));

    await waitFor(() => {
      expect(screen.getByTestId("server-error")).toHaveTextContent(
        "Database constraint breach detected."
      );
    });
  });

  it("navigates back to the admin posts page when cancelled", async () => {
    const user = userEvent.setup();

    renderWithRouter();

    await screen.findByTestId("admin-edit-post-form");

    await user.click(screen.getByTestId("btn-cancel"));

    expect(mockNavigate).toHaveBeenCalledWith("/admin/posts");
  });
});