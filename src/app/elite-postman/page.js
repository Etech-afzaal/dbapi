"use client";

import { useState, useEffect } from "react";
import styles from "../page.module.css";
import axios from "axios";
import Link from "next/link";
import DashboardNav from "../DashboardNav";
import PageShell from "../PageShell";
import PayloadTextArea from "../PayloadTextArea";
import ResponseMessage from "../ResponseMessage";
import ActionCodeInput from "../ActionCodeInput";

export const GatewayApiTest = ({
  payloadUrl = "/data/requestPayload.json",
  heading = "Elite Postman",
  subheading = "DB-Gatekeeper Test client",
}) => {
  const [gatewayApiUrl, setGatewayApiUrl] = useState(
    process.env.NEXT_PUBLIC_DBAPI_DEV_URL,
  );
  const [gatewayApiRequest, setGatewayApiRequest] = useState();
  const [gatewayApiRequestNotes, setGatewayApiRequestNotes] = useState();
  const [gatewayApiResponseStatus, setGatewayApiResponseStatus] = useState("");
  const [gatewayApiResponseText, setGatewayApiResponseText] = useState("");
  const [rawGatewayApiResponse, setRawGatewayApiResponse] = useState(""); // To store raw response
  const [showRaw, setShowRaw] = useState(false); // Toggle between raw and beautified view

  const [inProgress, setInProgress] = useState(false);

  const [requestResult, setRequestResult] = useState(""); // "success", "error" or ""
  const [actionCodes, setActionCodes] = useState([]);
  const [selectedActionCode, setSelectedActionCode] = useState("");

  const showInProgress = () => setInProgress(true);
  const hideInProgress = () => setInProgress(false);

  const [copied, setCopied] = useState(false);
  const [requestCopied, setRequestCopied] = useState(false);

  useEffect(() => {
    // Fetch action codes from JSON file when component mounts
    const fetchActionCodes = async () => {
      try {
        const response = await fetch(payloadUrl);
        if (!response.ok) {
          throw new Error("Failed to load action codes");
        }
        const data = await response.json();
        const normalizedData = Array.isArray(data) && data.every((item) => (item?.jData || item?.JData)?.P_ACTION_CODE)
          ? data.map((item) => {
              const header = item.jHeader || item.JHeader || {};
              const jData = item.jData || item.JData;
              const actionCode = jData.P_ACTION_CODE;
              const viewName = header.viewName || header.ViewName || "LOGIN";
              const metaData = item.jMetaData || item.JMetaData || {};
              const notes = item.notes || item.Notes || "";

              const appName = item.AppName || item.appName;

              return {
                code: actionCode,
                desc: "",
                notes,
                payload: {
                  ActionCode: actionCode,
                  ViewName: viewName,
                  ClientIP: header.clientIP || header.ClientIP || "::1",
                  ...(appName ? { AppName: appName } : {}),
                  JsonReq: {
                    JHeader: header,
                    JMetaData: metaData,
                    JData: jData,
                  },
                  Notes: notes,
                },
              };
            })
          : data;

        // Sort action codes alphabetically by code before setting state
        const sorted = Array.isArray(normalizedData)
          ? normalizedData
              .slice()
              .sort((a, b) => (a.code || "").localeCompare(b.code || ""))
          : normalizedData;
        setActionCodes(sorted);
      } catch (error) {
        console.error("Error fetching action codes:", error);
      }
    };

    fetchActionCodes();
  }, [payloadUrl]);

  const handleActionCodeChange = async (e) => {
    const selectedCode = e.target.value;
    setSelectedActionCode(selectedCode);

    // Find selected action code data
    const selectedAction = actionCodes.find(
      (action) => action.code === selectedCode,
    );

    if (selectedAction) {
      setGatewayApiRequest(JSON.stringify(selectedAction.payload, null, 2));
      setGatewayApiRequestNotes(selectedAction.notes);
    } else {
      setGatewayApiRequest("");
      setGatewayApiRequestNotes("");
    }

    // Clear response fields
    setGatewayApiResponseStatus("");
    setGatewayApiResponseText("");
    setRawGatewayApiResponse("");
    setRequestResult("");
    setShowRaw(false);
  };

  const toggleResponseView = () => {
    const nextShowRaw = !showRaw;
    setShowRaw(nextShowRaw);

    setGatewayApiResponseText(
      nextShowRaw
        ? String(rawGatewayApiResponse)
        : beautifyJson(rawGatewayApiResponse),
    );
  };
  const beautifyJson = (value) => {
    try {
      let json = value;

      // Parse repeatedly while response is still a JSON string
      while (typeof json === "string") {
        const parsed = JSON.parse(json);

        // Stop if parsing does not change the value
        if (parsed === json) break;

        json = parsed;
      }

      return JSON.stringify(json, null, 2);
    } catch (error) {
      console.error("Error beautifying JSON:", error);
      return typeof value === "string" ? value : JSON.stringify(value, null, 2);
    }
  };

  const handleCopy = () => {
    navigator.clipboard
      .writeText(gatewayApiResponseText)
      .then(() => {
        setCopied(true);
        setTimeout(() => setCopied(false), 2000); // Reset copied status after 2 seconds
      })
      .catch((err) => console.error("Failed to copy: ", err));
  };

  const handleCopyRequest = () => {
    navigator.clipboard
      .writeText(gatewayApiRequest)
      .then(() => {
        setRequestCopied(true);
        setTimeout(() => setRequestCopied(false), 2000); // Reset copied status after 2 seconds
      })
      .catch((err) => console.error("Failed to copy: ", err));
  };

  const handleClear = () => {
    setSelectedActionCode("");
    setGatewayApiRequest("");
    setGatewayApiRequestNotes("");
    setGatewayApiResponseStatus("");
    setGatewayApiResponseText("");
    setRawGatewayApiResponse("");
    setRequestResult("");
    setShowRaw(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Validate that a payload is provided
    if (!gatewayApiRequest || gatewayApiRequest.trim() === "") {
      setGatewayApiResponseStatus("Error");
      setGatewayApiResponseText(
        "Error: Please select an action code or provide a request payload",
      );
      setRequestResult("error");
      return;
    }

    setRequestResult("");
    showInProgress();

    try {
      // Step 2: Make a request to DBAPI or API Gateway
      const apiResponse = await callDBAPI(gatewayApiUrl, gatewayApiRequest);
      setGatewayApiResponseStatus(apiResponse.status);
      setRawGatewayApiResponse(apiResponse.text); // Save raw response
      setGatewayApiResponseText(beautifyJson(apiResponse.text)); // Save beautified response

      setRequestResult(apiResponse.success ? "success" : "error");
    } catch (error) {
      setRequestResult("error");
      setGatewayApiResponseStatus("Error");
      let errorMsg = error.message || "Unknown error";
      if (typeof errorMsg === "object") {
        errorMsg = JSON.stringify(errorMsg, null, 2);
      }
      setRawGatewayApiResponse(String(errorMsg));
      setGatewayApiResponseText(String(errorMsg));
    } finally {
      hideInProgress();
    }
  };

  const callDBAPI = async (url, requestPayload) => {
    try {
      let dbapiPayload =
        typeof requestPayload === "string"
          ? JSON.parse(requestPayload)
          : requestPayload;

      const jData = dbapiPayload.JsonReq?.JData || {};
      const jMetaData = dbapiPayload.JsonReq?.JMetaData || {};
      const jHeader = dbapiPayload.JsonReq?.JHeader || {};

      const data = {
        ActionCode: dbapiPayload.ActionCode,
        ViewName: dbapiPayload.ViewName,
        ClientIP: dbapiPayload.ClientIP,
        ...(dbapiPayload.AppName ? { AppName: dbapiPayload.AppName } : {}),
        JsonReq: {
          JHeader: {
            ...jHeader,
            ViewName: dbapiPayload.ViewName || jHeader.ViewName,
            ActionCode: dbapiPayload.ActionCode || jHeader.ActionCode,
            RequestedURL: url,
          },
          JMetaData: jMetaData,
          JData: jData,
        },
        Notes: dbapiPayload.Notes || "1",
        dbapiUrl: url,
      };

      const response = await axios.post("/api/dbapi", data, {
        headers: {
          "Content-Type": "application/json",
        },
        responseType: "json",
      });

      return response.data;
    } catch (error) {
      let errMsg = error.response ? error.response.data : error.message;

      if (typeof errMsg === "object") {
        errMsg = JSON.stringify(errMsg, null, 2);
      }

      return {
        status: `${error.response?.status || "Error"}`,
        text: String(errMsg),
        success: false,
      };
    }
  };

  return (
    <PageShell title={heading} tagline={subheading}>
    <div className={styles.container}>
      <DashboardNav />
      <form onSubmit={handleSubmit} className={styles.form}>
        <div className={styles.formGroup}>
          <label htmlFor="actionCode" className={styles.label}>
            Gateway API Request Action Code
          </label>
          <ActionCodeInput
            id="actionCode"
            value={selectedActionCode}
            onChange={handleActionCodeChange}
            actions={actionCodes}
          />
        </div>

        <div className={styles.formGroup}>
          <label htmlFor="txtGatewayAPIRequest" className={styles.label}>
            Gateway API Request Payload
          </label>
          <div style={{ position: "relative" }}>
            <span
              onClick={handleCopyRequest}
              className={styles.copyCode}
              style={{
                display: gatewayApiRequest ? "block" : "none",
                bottom: "auto",
              }}
            >
              {requestCopied ? "Copied!" : "Copy Code"}
            </span>
            <PayloadTextArea
              actionCode={selectedActionCode}
              id="txtGatewayAPIRequest"
              name="txtGatewayAPIRequest"
              value={gatewayApiRequest}
              onChange={(e) => setGatewayApiRequest(e.target.value)}
              className={styles.textArea}
            />
          </div>
        </div>
        <div className={styles.formGroup}>
          <label htmlFor="txtGatewayAPIRequest" className={styles.label}>
            Gateway API Call Notes
          </label>
          <textarea
            id="txtGatewayAPIRequestNotes"
            name="txtGatewayAPIRequestNotes"
            value={gatewayApiRequestNotes}
            onChange={(e) => setGatewayApiRequestNotes(e.target.value)}
            className={styles.textAreaSmall}
          />
        </div>

        <div className={styles.formGroup}>
          <div className={styles.buttonRow}>
            <button
              type="submit"
              name="btnSubmit"
              className={styles.submitButton}
            >
              {inProgress ? "Making Request..." : "Make API Request"}
            </button>

            {gatewayApiResponseText && (
              <button
                type="button"
                onClick={handleClear}
                className={styles.clearButton}
              >
                Clear Request &amp; Response
              </button>
            )}
          </div>
        </div>

        <div className={styles.formGroup}>
          <div className={styles.labelContainer}>
            <label htmlFor="txtGatewayAPIResponseStatus" className={styles.label}>
              Gateway API Response Status
            </label>
            <ResponseMessage result={requestResult} />
          </div>
          <input
            type="text"
            id="txtGatewayAPIResponseStatus"
            name="txtGatewayAPIResponseStatus"
            value={gatewayApiResponseStatus}
            readOnly
            className={`${styles.input} ${styles.readOnlyInput}`}
          />
        </div>
        <div className={styles.formGroup}>
          <div className={styles.labelContainer}>
            <label htmlFor="txtGatewayAPIResponseText" className={styles.label}>
              Gateway API Response
            </label>
            <a
              onClick={toggleResponseView}
              className={styles.toggleLink}
              style={{
                display: gatewayApiResponseText == "" ? "none" : "block",
              }}
            >
              {showRaw ? "Beautify JSON Response" : "Show Raw JSON Response"}
            </a>
          </div>

          <textarea
            id="txtGatewayAPIResponseText"
            name="txtGatewayAPIResponseText"
            value={gatewayApiResponseText}
            readOnly
            className={styles.textArea}
            hidden={true}
          />

          <div style={{ position: "relative" }}>
            {/* Copy Code Link */}
            <span
              onClick={handleCopy}
              className={styles.copyCode}
              style={{
                display: gatewayApiResponseText == "" ? "none" : "block",
              }}
            >
              {copied ? "Copied!" : "Copy Code"}
            </span>
            {/* Code Block */}
            <pre>
              <code className={styles.codeWrap}>{gatewayApiResponseText}</code>
            </pre>
          </div>
        </div>
        <div className={styles.lblLink}>
          <Link href="mailto:etech.sarmad@gmail.com">Report Issues</Link>
        </div>
      </form>
    </div>
    </PageShell>
  );
};

export default GatewayApiTest;

