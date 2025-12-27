import React from "react";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { postChat } from "../api";
import App from "../App";

jest.mock("../api", () => ({ postChat: jest.fn() }));
jest.mock("react-markdown", () => ({
  __esModule: true,
  default: ({ children }) => <div>{children}</div>,
}));

describe("LLM Chat Interface", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    postChat.mockResolvedValue({ data: { message: "Hello, human!" } });
  });

  test("renders header and basic UI elements", () => {
    render(<App />);

    expect(screen.getByText(/LLM Chat Interface/i)).toBeInTheDocument();
    expect(
      screen.getByPlaceholderText(/Type your message.../i),
    ).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /send/i })).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /clear chat/i }),
    ).toBeInTheDocument();
  });

  test("allows user to type a message", () => {
    render(<App />);
    const input = screen.getByPlaceholderText(/Type your message.../i);

    fireEvent.change(input, { target: { value: "Hello AI" } });
    expect(input.value).toBe("Hello AI");
  });

  test("sends a message and displays assistant response", async () => {
    postChat.mockResolvedValueOnce({
      data: { message: "Hello, human!" },
    });

    render(<App />);

    const input = screen.getByPlaceholderText(/Type your message.../i);
    fireEvent.change(input, { target: { value: "Hi there" } });

    const sendButton = screen.getByRole("button", { name: /send/i });
    fireEvent.click(sendButton);

    await waitFor(() => {
      expect(screen.getByText("You")).toBeInTheDocument();
      expect(screen.getByText("Assistant")).toBeInTheDocument();
      expect(screen.getByText("Hello, human!")).toBeInTheDocument();
    });
  });

  test("shows error message if API call fails", async () => {
    postChat.mockRejectedValueOnce(new Error("API Error"));
    const consoleErrorMock = jest
      .spyOn(console, "error")
      .mockImplementation(() => {});
    render(<App />);
    const input = screen.getByPlaceholderText(/Type your message.../i);
    fireEvent.change(input, { target: { value: "Test error" } });

    const sendButton = screen.getByRole("button", { name: /send/i });
    fireEvent.click(sendButton);

    await waitFor(() => {
      expect(
        screen.getByText("Sorry, I encountered an error. Please try again."),
      ).toBeInTheDocument();
    });
    consoleErrorMock.mockRestore();
  });

  test("clears chat when Clear Chat button is clicked", async () => {
    render(<App />);
    const input = screen.getByPlaceholderText(/Type your message.../i);
    const clearButton = screen.getByRole("button", { name: /clear chat/i });

    fireEvent.change(input, { target: { value: "Hello" } });
    fireEvent.submit(input.closest("form"));

    await waitFor(() => {
      expect(screen.getByText("You")).toBeInTheDocument();
    });

    fireEvent.click(clearButton);
    expect(screen.queryByText("You")).not.toBeInTheDocument();
  });

  test("disables input and button when loading", async () => {
    postChat.mockReturnValue(new Promise(() => {})); // pending promise

    render(<App />);
    const input = screen.getByPlaceholderText(/Type your message.../i);
    const sendButton = screen.getByRole("button", { name: /send/i });

    fireEvent.change(input, { target: { value: "Testing" } });
    fireEvent.click(sendButton);

    expect(input).toBeDisabled();
    expect(sendButton).toBeDisabled();
  });

  test("renders loading dots when waiting for assistant", async () => {
    postChat.mockReturnValue(new Promise(() => {})); // pending

    render(<App />);
    const input = screen.getByPlaceholderText(/Type your message.../i);
    fireEvent.change(input, { target: { value: "Wait test" } });
    fireEvent.submit(input.closest("form"));

    expect(await screen.findByText("Assistant")).toBeInTheDocument();
    expect(document.querySelector(".loading-dots")).toBeInTheDocument();
  });
});
