import { useState, useEffect, useMemo } from "react";
import { Routes, Route, useLocation, Outlet } from "react-router-dom";
import { ThemeProvider } from "@mui/material/styles";
import CssBaseline from "@mui/material/CssBaseline";
import Icon from "@mui/material/Icon";
import { CacheProvider } from "@emotion/react";
import createCache from "@emotion/cache";
import rtlPlugin from "stylis-plugin-rtl";

import MDBox from "components/MDBox";
import Sidenav from "pages/Sidenav";
import Configurator from "pages/Configurator";

import theme from "assets/theme";
import themeRTL from "assets/theme/theme-rtl";
import themeDark from "assets/theme-dark";
import themeDarkRTL from "assets/theme-dark/theme-rtl";

import routes from "routes";
import { useMaterialUIController, setMiniSidenav, setOpenConfigurator } from "context";
import brandWhite from "assets/images/logo-ct.png";
import brandDark from "assets/images/logo-ct-dark.png";
import { AuthProvider } from "hooks/useAuth";
import { ProtectedRoute } from "Router/protectedRoute";
import Dashboard from "layouts/dashboard";

export default function App() {
  const [controller, dispatch] = useMaterialUIController();
  const {
    miniSidenav,
    direction,
    layout,
    openConfigurator,
    sidenavColor,
    transparentSidenav,
    whiteSidenav,
    darkMode,
  } = controller;

  const [onMouseEnter, setOnMouseEnter] = useState(false);
  const [rtlCache, setRtlCache] = useState(null);
  const { pathname } = useLocation();

  // Clear user only once on mount
  useEffect(() => {
    window.localStorage.setItem("user", JSON.stringify(null));
  });

  // Create RTL cache once
  useEffect(() => {
    setRtlCache(createCache({ key: "rtl", stylisPlugins: [rtlPlugin] }));
  }, []);

  // Set document direction
  useEffect(() => {
    document.body.setAttribute("dir", direction);
  }, [direction]);

  // Reset scroll on route change
  useEffect(() => {
    document.documentElement.scrollTop = 0;
    document.scrollingElement.scrollTop = 0;
  }, [pathname]);

  // Handle mini sidenav hover
  const handleOnMouseEnter = () => {
    if (miniSidenav && !onMouseEnter) {
      setMiniSidenav(dispatch, false);
      setOnMouseEnter(true);
    }
  };
  const handleOnMouseLeave = () => {
    if (onMouseEnter) {
      setMiniSidenav(dispatch, true);
      setOnMouseEnter(false);
    }
  };

  // Toggle configurator
  const handleConfiguratorOpen = () => setOpenConfigurator(dispatch, !openConfigurator);

  // Memoize route generation
  const routeElements = useMemo(() => {
    const buildRoutes = (allRoutes) =>
      allRoutes.flatMap((route) => {
        if (route.collapse) return buildRoutes(route.collapse);
        if (route.route) {
          const element = route.protected ? (
            <ProtectedRoute>{route.component}</ProtectedRoute>
          ) : (
            route.component
          );
          return <Route path={route.route} element={element} key={route.key} />;
        }
        return [];
      });
    return buildRoutes(routes);
  }, [routes]);

  // Floating settings button
  const configsButton = (
    <MDBox
      display="flex"
      justifyContent="center"
      alignItems="center"
      width="3.25rem"
      height="3.25rem"
      bgColor="white"
      shadow="sm"
      borderRadius="50%"
      position="fixed"
      right="2rem"
      bottom="2rem"
      zIndex={99}
      color="dark"
      sx={{ cursor: "pointer" }}
      onClick={handleConfiguratorOpen}
    >
      <Icon fontSize="small">settings</Icon>
    </MDBox>
  );

  // Select theme
  const selectedTheme =
    direction === "rtl" ? (darkMode ? themeDarkRTL : themeRTL) : darkMode ? themeDark : theme;

  // Layout content
  const layoutContent = (
    <>
      <Routes>
        {routeElements}
        <Route
          path="/"
          element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          }
        />
      </Routes>
      {layout === "dashboard" && (
        <ProtectedRoute>
          <Sidenav
            color={sidenavColor}
            brand={(transparentSidenav && !darkMode) || whiteSidenav ? brandDark : brandWhite}
            brandName="Wonderson Home"
            routes={routes}
            onMouseEnter={handleOnMouseEnter}
            onMouseLeave={handleOnMouseLeave}
          />
          <Configurator />
          {configsButton}
        </ProtectedRoute>
      )}
      {layout === "vr" && (
        <ProtectedRoute>
          <Configurator />
        </ProtectedRoute>
      )}
    </>
  );

  return (
    <AuthProvider>
      {direction === "rtl" && rtlCache ? (
        <CacheProvider value={rtlCache}>
          <ThemeProvider theme={selectedTheme}>
            <CssBaseline />
            {layoutContent}
            <Outlet />
          </ThemeProvider>
        </CacheProvider>
      ) : direction === "rtl" && !rtlCache ? null : (
        <ThemeProvider theme={selectedTheme}>
          <CssBaseline />
          {layoutContent}
          <Outlet />
        </ThemeProvider>
      )}
    </AuthProvider>
  );
}
