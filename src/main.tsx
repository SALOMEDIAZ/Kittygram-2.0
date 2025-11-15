import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "../src/index.css";
import AppRouter from './routes/Approuter';
import { Provider } from 'react-redux';
import { store } from './store/store';

createRoot(document.getElementById("root")!).render(
    <StrictMode>
        <Provider store={store}>
            <AppRouter />
        </Provider>
    </StrictMode>
);
