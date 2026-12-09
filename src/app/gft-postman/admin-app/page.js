"use client";

import { GatewayApiTest } from "../../elite-postman/page";

export default function GftAdminAppPage() {
  return (
    <GatewayApiTest
      payloadUrl="/data/gftAdminApp/gftAdminPayload.json"
      heading="GFT Admin App"
      subheading="GFT Admin Web (ADM.*) DB-Gatekeeper Test client"
    />
  );
}
