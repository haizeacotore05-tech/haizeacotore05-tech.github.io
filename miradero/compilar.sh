#!/bin/sh
# Compila app.jsx (con React dentro) a app.js. Necesita esbuild, react y react-dom.
cd "$(dirname "$0")"; T=$(mktemp -d)
echo 'import * as R from "react";import {createRoot} from "react-dom/client";import {createPortal} from "react-dom";window.React=R;window.ReactDOM={createRoot,createPortal};' > $T/r.js
cp app.jsx $T/app.jsx; echo 'import "./r.js";import "./app.jsx";' > $T/main.js
NODE_PATH=${NODE_PATH:-$(npm root -g)} ${ESBUILD:-esbuild} $T/main.js --bundle --minify --target=es2020 --jsx=transform --define:process.env.NODE_ENV='"production"' --outfile=app.js --log-level=warning
