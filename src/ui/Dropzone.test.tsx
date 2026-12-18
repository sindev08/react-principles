import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { Dropzone } from "./Dropzone";

describe("Dropzone", () => {
  const originalCreateObjectURL = URL.createObjectURL;
  const originalRevokeObjectURL = URL.revokeObjectURL;

  beforeEach(() => {
    URL.createObjectURL = vi.fn(() => "blob:http://localhost/mock-preview");
    URL.revokeObjectURL = vi.fn();
  });

  afterEach(() => {
    URL.createObjectURL = originalCreateObjectURL;
    URL.revokeObjectURL = originalRevokeObjectURL;
  });

  it("creates local image preview on selection and cleans up on Remove", () => {
    const onFilesSelect = vi.fn();
    const onRemove = vi.fn();

    const { container } = render(
      <Dropzone
        label="Cover photo"
        accept="image/png,image/jpeg"
        maxSizeBytes={5 * 1024 * 1024}
        onFilesSelect={onFilesSelect}
        onRemove={onRemove}
      />,
    );

    const fileInput = container.querySelector(
      'input[type="file"]',
    ) as HTMLInputElement;
    const imgFile = new File(["binary-image-data"], "hero.png", {
      type: "image/png",
    });

    fireEvent.change(fileInput, { target: { files: [imgFile] } });

    expect(onFilesSelect).toHaveBeenCalledWith([imgFile]);
    expect(URL.createObjectURL).toHaveBeenCalledWith(imgFile);

    const previewImg = screen.getByRole("img", { name: "hero.png" });
    expect(previewImg).toHaveAttribute("src", "blob:http://localhost/mock-preview");
    expect(screen.getByText("hero.png")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Remove" }));
    expect(URL.revokeObjectURL).toHaveBeenCalledWith(
      "blob:http://localhost/mock-preview",
    );
    expect(onRemove).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole("img")).not.toBeInTheDocument();
  });

  it("validates maxSizeBytes and accept rules without calling onFilesSelect", () => {
    const onFilesSelect = vi.fn();
    const onError = vi.fn();

    const { container } = render(
      <Dropzone
        label="Document"
        accept=".pdf,application/pdf"
        maxSizeBytes={1024}
        onFilesSelect={onFilesSelect}
        onError={onError}
      />,
    );

    const fileInput = container.querySelector(
      'input[type="file"]',
    ) as HTMLInputElement;

    // Invalid extension / MIME
    const invalidType = new File(["hello"], "notes.txt", {
      type: "text/plain",
    });
    fireEvent.change(fileInput, { target: { files: [invalidType] } });

    expect(onFilesSelect).not.toHaveBeenCalled();
    expect(onError).toHaveBeenCalledTimes(1);
    expect(screen.getByRole("alert")).toHaveTextContent(/not an accepted format/i);

    // Oversized PDF (> 1024 bytes)
    const oversizedPdf = new File([new Uint8Array(2048)], "report.pdf", {
      type: "application/pdf",
    });
    fireEvent.change(fileInput, { target: { files: [oversizedPdf] } });

    expect(onFilesSelect).not.toHaveBeenCalled();
    expect(onError).toHaveBeenCalledTimes(2);
    expect(screen.getByRole("alert")).toHaveTextContent(/exceeds the 1 KB size limit/i);
  });

  it("handles drag-and-drop, keyboard activation, non-image files, and upload progress", () => {
    const onFilesSelect = vi.fn();

    const { container, rerender } = render(
      <Dropzone label="CSV Import" accept=".csv" onFilesSelect={onFilesSelect} />,
    );

    const trigger = screen.getByRole("button", { name: "CSV Import" });
    const fileInput = container.querySelector(
      'input[type="file"]',
    ) as HTMLInputElement;
    const clickSpy = vi.spyOn(fileInput, "click");

    // Keyboard Enter triggers hidden file input click
    fireEvent.keyDown(trigger, { key: "Enter" });
    expect(clickSpy).toHaveBeenCalledTimes(1);

    // DragOver highlights -> Drop processes file
    fireEvent.dragOver(trigger);
    expect(trigger).toHaveClass("border-primary");

    const csvFile = new File(["id,name\n1,Ada"], "guests.csv", {
      type: "text/csv",
    });
    fireEvent.drop(trigger, { dataTransfer: { files: [csvFile] } });

    expect(onFilesSelect).toHaveBeenCalledWith([csvFile]);
    expect(screen.getByText("guests.csv")).toBeInTheDocument();

    // Controlled uploading + progress bar
    rerender(
      <Dropzone
        label="CSV Import"
        value={[csvFile]}
        isUploading
        progress={65}
      />,
    );

    expect(
      screen.getByRole("progressbar", { name: "Upload progress" }),
    ).toHaveAttribute("aria-valuenow", "65");
  });

  it("applies sm, md, and lg sizing classes", () => {
    const { rerender } = render(<Dropzone label="Banner" size="sm" />);
    expect(screen.getByRole("button", { name: "Banner" })).toHaveClass("py-4");

    rerender(<Dropzone label="Banner" size="lg" />);
    expect(screen.getByRole("button", { name: "Banner" })).toHaveClass("py-12");
  });
});
