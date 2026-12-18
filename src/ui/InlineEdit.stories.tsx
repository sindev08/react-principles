import type { Meta, StoryObj } from "@storybook/react";
import { useState } from "react";
import { InlineEdit, type InlineEditOption } from "./InlineEdit";
import { StorySurface } from "./storybook-utils";

const STATUS_OPTIONS: InlineEditOption[] = [
  { label: "Planned", value: "planned" },
  { label: "In Progress", value: "in-progress" },
  { label: "Ready for QA", value: "qa" },
  { label: "Shipped", value: "shipped" },
];

const meta = {
  title: "UI/InlineEdit",
  component: InlineEdit,
} satisfies Meta<typeof InlineEdit>;

export default meta;
type Story = StoryObj<typeof meta>;

function DefaultDemo() {
  const [title, setTitle] = useState("Q4 Frontend Architecture Roadmap");

  return (
    <StorySurface className="w-[420px] space-y-3">
      <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
        Click the text below to edit in place (Enter/blur to save, Escape to cancel):
      </p>
      <InlineEdit
        value={title}
        onCommit={setTitle}
        size="lg"
        ariaLabel="Document title"
        className="font-semibold"
      />
    </StorySurface>
  );
}

function SelectModeDemo() {
  const [status, setStatus] = useState("in-progress");

  return (
    <StorySurface className="w-[320px] space-y-2">
      <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
        Borderless select cell commits immediately on change:
      </p>
      <InlineEdit
        mode="select"
        value={status}
        options={STATUS_OPTIONS}
        onCommit={setStatus}
        ariaLabel="Task status"
      />
    </StorySurface>
  );
}

interface RowItem {
  id: string;
  name: string;
  email: string;
  status: string;
}

function SpreadsheetTableDemo() {
  const [rows, setRows] = useState<RowItem[]>([
    { id: "1", name: "Ada Lovelace", email: "ada@reactprinciples.dev", status: "shipped" },
    { id: "2", name: "Grace Hopper", email: "grace@reactprinciples.dev", status: "in-progress" },
    { id: "3", name: "Alan Turing", email: "alan@reactprinciples.dev", status: "qa" },
  ]);

  const updateRow = (id: string, field: keyof Omit<RowItem, "id">, next: string) => {
    setRows((prev) =>
      prev.map((row) => (row.id === id ? { ...row, [field]: next } : row)),
    );
  };

  return (
    <StorySurface className="w-[620px]">
      <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-[#1f2937]">
        <table className="w-full min-w-[580px] text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500 dark:border-[#1f2937] dark:bg-[#161b22] dark:text-slate-400">
            <tr>
              <th className="min-w-[160px] px-3 py-2.5">Engineer</th>
              <th className="min-w-[210px] px-3 py-2.5">Email</th>
              <th className="w-44 min-w-[156px] whitespace-nowrap px-3 py-2.5">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 bg-white dark:divide-[#1f2937] dark:bg-[#0d1117]">
            {rows.map((row) => (
              <tr key={row.id}>
                <td className="p-1.5">
                  <InlineEdit
                    size="sm"
                    value={row.name}
                    onCommit={(val) => updateRow(row.id, "name", val)}
                    ariaLabel={`Name for ${row.name}`}
                  />
                </td>
                <td className="p-1.5">
                  <InlineEdit
                    size="sm"
                    inputType="email"
                    value={row.email}
                    onCommit={(val) => updateRow(row.id, "email", val)}
                    ariaLabel={`Email for ${row.name}`}
                  />
                </td>
                <td className="p-1.5">
                  <InlineEdit
                    size="sm"
                    mode="select"
                    value={row.status}
                    options={STATUS_OPTIONS}
                    onCommit={(val) => updateRow(row.id, "status", val)}
                    ariaLabel={`Status for ${row.name}`}
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </StorySurface>
  );
}

export const Default: Story = {
  render: () => <DefaultDemo />,
};

export const SelectMode: Story = {
  render: () => <SelectModeDemo />,
};

export const SpreadsheetTable: Story = {
  render: () => <SpreadsheetTableDemo />,
};

export const SizesAndDisabled: Story = {
  render: () => (
    <StorySurface className="w-[380px] space-y-3">
      <InlineEdit size="sm" defaultValue="Small cell (sm)" ariaLabel="Small cell" />
      <InlineEdit size="md" defaultValue="Medium cell (md)" ariaLabel="Medium cell" />
      <InlineEdit size="lg" defaultValue="Large title (lg)" ariaLabel="Large cell" />
      <InlineEdit disabled defaultValue="Read-only disabled cell" ariaLabel="Disabled cell" />
    </StorySurface>
  ),
};
