#!/bin/bash
# MedTriage AI — start both servers

echo ""
echo "Starting MedTriage AI..."
echo ""

# Check for .env
if [ ! -f "artifacts/api-server/.env" ]; then
  echo "ERROR: Missing artifacts/api-server/.env"
  echo "Create it with:"
  echo "  PORT=8080"
  echo "  NODE_ENV=development"
  echo "  AI_INTEGRATIONS_OPENAI_BASE_URL=https://api.openai.com/v1"
  echo "  AI_INTEGRATIONS_OPENAI_API_KEY=sk-your-key-here"
  echo "  DATABASE_URL=postgresql://user:password@host/dbname"
  echo ""
  exit 1
fi

# Start backend
echo "[1/2] Starting backend on http://localhost:8080 ..."
pnpm --filter @workspace/api-server run dev &
BACKEND_PID=$!

sleep 4

# Start frontend
echo "[2/2] Starting frontend on http://localhost:5173 ..."
pnpm --filter @workspace/medtriage-web run dev &
FRONTEND_PID=$!

echo ""
echo "Both servers are running!"
echo "  Frontend  →  http://localhost:5173"
echo "  Patient Portal  →  http://localhost:5173/app"
echo "  Physician Dashboard  →  http://localhost:5173/physician"
echo ""
echo "Press Ctrl+C to stop both servers."
echo ""

trap "kill $BACKEND_PID $FRONTEND_PID 2>/dev/null; exit" INT
wait
