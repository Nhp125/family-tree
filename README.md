## 📋 Prerequisites

- Node.js (v14.x or higher)
- npm or yarn 

## 🛠️ Installation
```bash
git clone <repository-url>
cd frontend
```

1. Install dependencies:
   ```bash
   npm install
   # or
   yarn install
   ```
   
2. Start the development server:
   ```bash
   npm start
   # or
   yarn start
   ```

## 📁 Project Structure

```
react_app/
├── public/             # Static assets
├── src/
│   ├── components/     # Reusable UI components
│   ├── pages/          # Page components
│   ├── styles/         # Global styles and Tailwind configuration
│   ├── App.jsx         # Main application component
│   ├── Routes.jsx      # Application routes
│   └── index.jsx       # Application entry point
├── .env                # Environment variables
├── index.html          # HTML template
├── package.json        # Project dependencies and scripts
├── tailwind.config.js  # Tailwind CSS configuration
└── vite.config.js      # Vite configuration
```

## 🧩 Adding Routes

To add new routes to the application, update the `Routes.jsx` file:

```jsx
import { useRoutes } from "react-router-dom";
import HomePage from "pages/HomePage";
import AboutPage from "pages/AboutPage";

const ProjectRoutes = () => {
  let element = useRoutes([
    { path: "/", element: <HomePage /> },
    { path: "/about", element: <AboutPage /> },
    // Add more routes as needed
  ]);

  return element;
};
```


## 📦 Key Dependencies

### Family Tree Visualization
- **family-chart** (v0.9.0) - D3.js-based family tree library
  - GitHub: https://github.com/SanichKotikov/react-family-tree
  - Documentation: https://sanichkotikov.github.io/react-family-tree/
  - Features: Interactive family trees with custom HTML cards, SVG connections, pan/zoom functionality

## 📦 Deployment

Build the application for production:

```bash
npm run build
```


