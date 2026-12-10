"use client";

import { GatewayApiTest } from "../../elite-postman/page";

export default function GftGatewayConnectorPage() {
  return (
    <GatewayApiTest
      payloadUrl="/data/gftGatewayConnector/gftGwcPayload.json"
      heading="GFT Gateway Connector"
      subheading="GFT outbound message gateway (GWC.*) DB-Gatekeeper Test client"
    />
  );
}
