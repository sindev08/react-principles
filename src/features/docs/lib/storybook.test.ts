import { describe, expect, it } from "vitest";
import {
  getStorybookComponentUrl,
  getStorybookEmbedUrl,
  STORYBOOK_BASE_URL,
} from "./storybook";

describe("getStorybookComponentUrl", () => {
  it("builds the default story URL from a component slug", () => {
    expect(getStorybookComponentUrl("button")).toBe(
      `${STORYBOOK_BASE_URL}/?path=/story/ui-button--default`,
    );
  });

  it("preserves hyphenated slugs", () => {
    expect(getStorybookComponentUrl("alert-dialog")).toBe(
      `${STORYBOOK_BASE_URL}/?path=/story/ui-alertdialog--destructive`,
    );
  });

  it("maps multi-word Storybook titles to their actual story ids", () => {
    expect(getStorybookComponentUrl("adaptive-popover")).toBe(
      `${STORYBOOK_BASE_URL}/?path=/story/ui-adaptivepopover--default`,
    );
    expect(getStorybookComponentUrl("bottom-sheet")).toBe(
      `${STORYBOOK_BASE_URL}/?path=/story/ui-bottomsheet--default`,
    );
    expect(getStorybookComponentUrl("date-picker")).toBe(
      `${STORYBOOK_BASE_URL}/?path=/story/ui-datepicker--default`,
    );
    expect(getStorybookComponentUrl("dropdown-menu")).toBe(
      `${STORYBOOK_BASE_URL}/?path=/story/ui-dropdownmenu--default`,
    );
    expect(getStorybookComponentUrl("inline-edit")).toBe(
      `${STORYBOOK_BASE_URL}/?path=/story/ui-inlineedit--default`,
    );
    expect(getStorybookComponentUrl("radio-group")).toBe(
      `${STORYBOOK_BASE_URL}/?path=/story/ui-radiogroup--default`,
    );
    expect(getStorybookComponentUrl("search-dialog")).toBe(
      `${STORYBOOK_BASE_URL}/?path=/story/ui-searchdialog--default`,
    );
    expect(getStorybookComponentUrl("time-picker")).toBe(
      `${STORYBOOK_BASE_URL}/?path=/story/ui-timepicker--default`,
    );
    expect(getStorybookComponentUrl("code-block")).toBe(
      `${STORYBOOK_BASE_URL}/?path=/story/ui-codeblock--default`,
    );
    expect(getStorybookComponentUrl("event-calendar")).toBe(
      `${STORYBOOK_BASE_URL}/?path=/story/ui-eventcalendar--default`,
    );
    expect(getStorybookComponentUrl("kanban-board")).toBe(
      `${STORYBOOK_BASE_URL}/?path=/story/ui-kanbanboard--default`,
    );
    expect(getStorybookComponentUrl("video-player")).toBe(
      `${STORYBOOK_BASE_URL}/?path=/story/ui-videoplayer--default`,
    );
    expect(getStorybookComponentUrl("viewport-guide")).toBe(
      `${STORYBOOK_BASE_URL}/?path=/story/ui-viewportguide--default`,
    );
  });

  it("maps components without a Default story to the closest primary story", () => {
    expect(getStorybookComponentUrl("separator")).toBe(
      `${STORYBOOK_BASE_URL}/?path=/story/ui-separator--horizontal`,
    );
    expect(getStorybookComponentUrl("tabs")).toBe(
      `${STORYBOOK_BASE_URL}/?path=/story/ui-tabs--underline`,
    );
    expect(getStorybookComponentUrl("tooltip")).toBe(
      `${STORYBOOK_BASE_URL}/?path=/story/ui-tooltip--top`,
    );
  });

  it("builds iframe-friendly storybook URLs for embedded previews", () => {
    expect(getStorybookEmbedUrl("button")).toBe(
      `${STORYBOOK_BASE_URL}/iframe.html?id=ui-button--default&viewMode=story`,
    );
    expect(getStorybookEmbedUrl("alert-dialog")).toBe(
      `${STORYBOOK_BASE_URL}/iframe.html?id=ui-alertdialog--destructive&viewMode=story`,
    );
  });
});
