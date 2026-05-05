# Smart Dustbin Backend

Node.js + Express backend for the Smart Dustbin system.  
This service is intended to receive device status/telemetry, support app-facing APIs, and centralize auth and error handling.

## Related Project (Firmware)

This backend is paired with the ESP32-S3 firmware project at:

`/workspace/programs/projects/smart_dustbin/smart_dustbin_cpp`

From that codebase:

- Board/framework: `adafruit_feather_esp32s3` + Arduino (`platformio.ini`)
- Sensors/actuators:
  - Ultrasonic sensors (wet/dry bins + moisture-check trigger)
  - Soil moisture sensor
  - Servo for bin lid movement
  - Buzzer alerts
- Reporting loop:
  - `TRASH_CHECK_INTERVAL` is `60000` ms
  - Device calls backend via `BACKEND_API_URL`
- Device constants are defined in `smart_dustbin_cpp/src/utils/config.h`

## Current Backend Status

- App entry: `src/app.ts`
- Base route: `GET /` -> `Hello World`
- Versioned API mount: `/v1`
- 404 JSON handler for unknown routes
- Unified global error middleware in `src/error/globalErrorHandler.ts`

Controllers are present in:

- `src/controllers/v1/auth.controller.ts`
- `src/controllers/v1/chat.controller.ts`

but route wiring in `src/routes/v1/index.ts` is currently minimal, so add endpoints there before expecting these controllers to be reachable.

## Error Response Format

The backend now uses a consistent error shape:

```json
{
  "success": false,
  "status": "fail",
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Invalid request",
    "statusCode": 400,
    "details": []
  }
}
```

Handled categories include:

- Logical/application errors (`AppError`)
- Validation errors
- Invalid JSON body syntax
- Upstream API/axios errors
- Unknown/unhandled runtime errors

## Prerequisites

- Node.js 18+ (recommended)
- npm

## Installation

```bash
npm install
```

## Configuration

Create `.env` in project root.

Example:

```env
PORT=5000
NODE_ENV=development

# Logging
LOG_LEVEL=info
LOG_OUTPUT=console
LOG_FILE_PATH=logs/app.log
```

Add your project-specific secrets/endpoints as needed (database, auth providers, etc.).

## Run

Development:

```bash
npm run dev
```

Production-style run:

```bash
npm start
```

Build:

```bash
npm run build
```

## Suggested Firmware -> Backend Contract

Because the firmware reports wet/dry bin levels periodically, a practical API contract is:

- `POST /v1/trash-level`
- Payload example:

```json
{
  "deviceId": "esp32s3-001",
  "dryLevelCm": 32,
  "wetLevelCm": 18,
  "isAnyBinFull": true,
  "timestamp": "2026-05-05T20:00:00.000Z"
}
```

This endpoint is not fully wired in the current backend yet, but it matches the intent of the firmware constants and reporting flow.

## Backend Structure

```text
src/
  app.ts
  controllers/
  routes/
  error/
  utils/
  environment/
  database/
  models/
  validations/
```
