import {
  Button,
  RangeSlider,
  DataTable,
  Histogram,
  QuickActions,
  ModelComparison,
  SiteHeader,
  QRCode,
} from "@bubblgum/ui-web";
import { IconPlus } from "@tabler/icons-react";
const options = [{ label: "One", value: "one", icon: IconPlus }];
export const checks = (
  <>
    <Button icon={IconPlus}>Create</Button>
    <SiteHeader brand="Lab" items={options} position="floating" />
    <QuickActions actions={options} />
    <RangeSlider
      label="Time"
      defaultValue={[10, 20]}
      onChange={([a, b]) => a + b}
    />
    <DataTable
      columns={[
        { key: "loss", label: "Loss", render: (_, row) => row.loss.toFixed(1) },
      ]}
      rows={[{ loss: 0.1 }]}
    />
    <Histogram samples={[1, 2, 3]} />
    <QRCode value="https://figranium.dev" size={200} level="Q" label="Visit Figranium" />
    {/* @ts-expect-error invalid error correction level */}
    <QRCode value="example" level="Z" />
    <QRCode value="https://figranium.dev" title="Scan setup QR code" />
    <ModelComparison
      models={[{ id: "a", name: "Test", values: { ms: 1 } }]}
      metrics={[{ key: "ms", label: "Time" }]}
    />
    {/* @ts-expect-error the appearance is controlled by semantic props */}
    <Button style={{ color: "red" }}>No style override</Button>
  </>
);
