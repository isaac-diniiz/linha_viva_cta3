import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { DragCard } from "../../components/DragCard";
import { Header } from "../shared";

describe("textos para a apresentação", () => {
  it("o cabeçalho mostra só o papel, sem a palavra demonstração", () => {
    render(<Header role="PROJEÇÃO" />);
    expect(screen.getByText("PROJEÇÃO")).toBeInTheDocument();
    expect(screen.queryByText(/demonstra/i)).toBeNull();
  });

  it("o cartão só pede para segurar e arrastar quando dá para mover", () => {
    const props = {
      label: "Evaporação",
      boardRef: { current: null },
      version: 1,
      onPreview: () => {},
      onLocalPreview: () => {},
      onDrop: async () => {},
    };
    const { rerender } = render(<DragCard {...props} disabled={false} />);
    expect(screen.getByText("Segure e arraste")).toBeInTheDocument();
    rerender(<DragCard {...props} disabled />);
    expect(screen.queryByText("Segure e arraste")).toBeNull();
  });
});
